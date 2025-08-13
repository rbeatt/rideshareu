'use client';

import { Button } from '@components/common/button';
import DatePicker from '@components/common/date-picker';
import DropdownSelect from '@components/common/dropdown-select';
import WithSpinner from '@components/common/with-spinner';
import CommuteCard from '@components/commute-card';
import SelectedCommuteModal from '@components/modal/selected-commute';
import withAuth from '@components/protected-route';
import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { useCommute } from '@lib/context/commute-context';
import { useFavouriteCommute } from '@lib/context/favourite-commute-context';
import { useJoinRequest } from '@lib/context/join-request-context';
import { useProfile } from '@lib/context/profile-context';
import { useStripeCustomer } from '@lib/context/stripe-customer-context';
import { useToast } from '@lib/context/toast-context';
import { CommuteDetails } from '@lib/types/commute-combined';
import {
  JoinRequest,
  JoinRequestStatus,
  JoinRequestType,
} from '@lib/types/join-request';
import { ToastType } from '@lib/types/toast';
import { isOwner, toTitleCase } from '@lib/utils';
import { format, parse } from 'date-fns';
import { X } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';

function DashboardParent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Dashboard />
    </Suspense>
  );
}

function Dashboard() {
  const [filters, setFilters] = useState({
    startLocation: '',
    endLocation: '',
    departureDateTime: '',
    transportMode: '',
  });
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [selectedCommute, setSelectedCommute] = useState<CommuteDetails | null>(
    null,
  );
  const [loadingCommuteIds, setLoadingCommuteIds] = useState<Set<number>>(
    new Set(),
  );
  const [joinRequestsLoading, setJoinRequestsLoading] = useState(true);

  const {
    joinedCommutes,
    getJoinedCommutes,
    getCommutesCombined,
    completeCommutes,
    isLoading,
  } = useCommute();
  const { createJoinRequest, fetchRequests, requests } = useJoinRequest();
  const { getUser, user } = useAuth();
  const { userProfile, viewUserProfile, isProfileLoading } = useProfile();
  const { getStripeCustomerId } = useStripeCustomer();
  const { addToast } = useToast();
  const {
    getUserFavouriteCommutes,
    addFavouriteCommute,
    deleteFavouriteCommute,
  } = useFavouriteCommute();
  const [commutesLoaded, setCommutesLoaded] = useState(false);
  const [commutesCombined, setCommutesCombined] = useState<CommuteDetails[]>(
    [],
  );
  const [favouriteCommuteIds, setFavouriteCommuteIds] = useState<number[]>([]);

  useEffect(() => {
    if (user?.userId) {
      getUserFavouriteCommutes(user.userId)
        .then((favourites) => {
          const ids = favourites;
          setFavouriteCommuteIds(ids);
        })
        .catch((error) => {
          console.error('Error fetching favourites in Dashboard:', error);
        });
    }
  }, [user?.userId, getUserFavouriteCommutes]);

  const handleToggleFavourite = useCallback(
    async (commuteId: number, currentlyFavourite: boolean) => {
      if (!user?.userId) return;
      if (currentlyFavourite) {
        const result = await deleteFavouriteCommute(user.userId, commuteId);
        if (result.success) {
          setFavouriteCommuteIds((prev) =>
            prev.filter((id) => id !== commuteId),
          );
        }
      } else {
        const result = await addFavouriteCommute(user.userId, commuteId);
        if (result.success) {
          setFavouriteCommuteIds((prev) => [...prev, commuteId]);
        }
      }
    },
    [user?.userId, addFavouriteCommute, deleteFavouriteCommute],
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        await completeCommutes();

        const [userData, commutes] = await Promise.all([
          getUser(),
          getCommutesCombined(),
        ]);
        setCommutesLoaded(true);
        if (!userData.user || !commutes) {
          addToast(Notifications.PROFILE.FETCH_ERROR, ToastType.ERROR);
          return;
        }
        await viewUserProfile(userData.user.userId);
        setCommutesCombined(commutes.commutes);
        await Promise.all([
          getJoinedCommutes(userData.user.userId),
          fetchRequests(userData.user.userId, JoinRequestType.PARTICIPANT),
        ]);
        await getStripeCustomerId(userData.user.userId);
      } catch (error) {
        console.error(
          'Dashboard: Error fetching commute data or join requests:',
          error,
        );
        addToast(Notifications.GENERAL.FETCH_ERROR, ToastType.ERROR);
      } finally {
        setJoinRequestsLoading(false);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const searchParams = useSearchParams();
  const router = useRouter();

  const handleSearchParams = useCallback(() => {
    const commuteId = searchParams.get('commuteId');

    if (commutesLoaded && commuteId && commutesCombined.length > 0) {
      const matchingCommute = commutesCombined.find(
        (commute) => commute.commuteId === Number(commuteId),
      );

      if (matchingCommute) {
        setSelectedCommute(matchingCommute);
        setShowModal(true);
      } else {
        addToast(Notifications.COMMUTE.SENT_COMMUTE_ERROR, ToastType.ERROR);
      }

      router.replace('/dashboard');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, commutesCombined, commutesLoaded, router]);

  useEffect(() => {
    handleSearchParams();
  }, [handleSearchParams]);

  const startLocationOptions = useMemo(() => {
    const locations = new Set(
      commutesCombined.map((c) => c.startLocation.locationName),
    );
    return Array.from(locations).map((loc) => ({
      value: loc,
      label: toTitleCase(loc),
    }));
  }, [commutesCombined]);

  const endLocationOptions = useMemo(() => {
    const locations = new Set(
      commutesCombined.map((c) => c.universities.universityName),
    );
    return Array.from(locations).map((loc) => ({
      value: loc,
      label: loc,
    }));
  }, [commutesCombined]);

  const transportModeOptions = useMemo(() => {
    const modes = new Set(commutesCombined.map((c) => c.transportMode));
    return Array.from(modes).map((mode) => ({
      value: mode,
      label: mode,
    }));
  }, [commutesCombined]);

  const filteredCommutes = useMemo(() => {
    return commutesCombined.filter(
      ({
        startLocation,
        universities,
        departureDateTime,
        transportMode,
        availableSeats,
        commuteId,
      }) => {
        const selectedDate = filters.departureDateTime
          ? new Date(filters.departureDateTime)
          : null;
        const commuteDate = new Date(departureDateTime);
        const isAfterSelectedDate =
          !selectedDate || commuteDate >= selectedDate;

        const matchesEndLocation =
          !filters.endLocation ||
          universities.universityName.toLowerCase() ===
            filters.endLocation.toLowerCase();

        return (
          availableSeats > 0 &&
          (!showFavoritesOnly || favouriteCommuteIds.includes(commuteId)) &&
          (!filters.startLocation ||
            startLocation.locationName
              .toLowerCase()
              .includes(filters.startLocation.toLowerCase())) &&
          matchesEndLocation &&
          isAfterSelectedDate &&
          (!filters.transportMode ||
            filters.transportMode === 'all' ||
            transportMode === filters.transportMode)
        );
      },
    );
  }, [commutesCombined, filters, favouriteCommuteIds, showFavoritesOnly]);

  const handleFilterChange = (
    key: keyof typeof filters,
    value: string | number,
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters({
      startLocation: '',
      endLocation: '',
      departureDateTime: '',
      transportMode: '',
    });
    setShowFavoritesOnly(false);
    setResetKey((prevKey) => prevKey + 1);
  };

  const toggleFavoritesFilter = () => {
    setShowFavoritesOnly((prev) => !prev);
  };

  const handleJoinRequest = async (commuteId: number) => {
    setLoadingCommuteIds((prev) => new Set(prev).add(commuteId));
    try {
      const result = await createJoinRequest(user?.userId || '', commuteId);
      if (!result.success) {
        addToast(Notifications.JOIN_REQUEST.CREATE_ERROR, ToastType.ERROR);
      } else {
        addToast(Notifications.JOIN_REQUEST.CREATE_SUCCESS, ToastType.SUCCESS);
      }
    } catch (error) {
      console.error(
        `handleJoinRequest: An unexpected error occurred while creating a join request for commute ID: ${commuteId}. Error details:`,
        error,
      );
      addToast(Notifications.JOIN_REQUEST.CREATE_ERROR, ToastType.ERROR);
    } finally {
      setLoadingCommuteIds((prev) => {
        const updated = new Set(prev);
        updated.delete(commuteId);
        return updated;
      });
    }
  };

  const getCommuteJoinStatus = (
    commuteId: number,
  ): { joined: boolean; status: JoinRequestStatus | null } => {
    for (const [, joinRequestsByStatus] of Object.entries(
      requests.participant,
    )) {
      const found = joinRequestsByStatus.find(
        (req: JoinRequest) => req.commuteId === commuteId,
      );
      if (found) {
        return { joined: true, status: found.requestStatus };
      }
    }
    return { joined: false, status: null };
  };

  return (
    <WithSpinner
      isLoading={isLoading || joinRequestsLoading || isProfileLoading}
    >
      <div id="dashboard-container" className="container mx-auto p-4">
        <div className="flex flex-col gap-3 pb-9 lg:flex-row">
          <div className="grid flex-1 grid-cols-1 gap-3 lg:grid-cols-4">
            <DropdownSelect
              key={`${resetKey}-startLocation`}
              placeholder="Start Location"
              options={startLocationOptions}
              defaultValue={filters.startLocation}
              onChange={(value) => handleFilterChange('startLocation', value)}
            />
            <DropdownSelect
              key={`${resetKey}-endLocation`}
              placeholder="End Location"
              options={endLocationOptions}
              defaultValue={filters.endLocation}
              onChange={(value) => handleFilterChange('endLocation', value)}
            />
            <DatePicker
              date={
                filters.departureDateTime
                  ? parse(filters.departureDateTime, 'yyyy-MM-dd', new Date())
                  : undefined
              }
              onSelect={(selectedDate) =>
                handleFilterChange(
                  'departureDateTime',
                  selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '',
                )
              }
              disabledDays
            />
            <DropdownSelect
              key={`${resetKey}-transportMode`}
              placeholder="Select Transport Mode"
              options={transportModeOptions}
              defaultValue={filters.transportMode}
              onChange={(value) => handleFilterChange('transportMode', value)}
            />
          </div>
          <div className="flex gap-2">
            <Button
              onClick={toggleFavoritesFilter}
              variant={showFavoritesOnly ? 'default' : 'outline'}
            >
              {showFavoritesOnly ? 'All Commutes' : 'Favorites Only'}
            </Button>
            <Button onClick={handleResetFilters} variant="destructive-outline">
              <X className="mr-2 size-4" />
              Reset Filters
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div>Loading...</div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCommutes
              .sort(
                (a, b) =>
                  new Date(a.departureDateTime).getTime() -
                  new Date(b.departureDateTime).getTime(),
              )
              .map((commute) => {
                return (
                  <CommuteCard
                    key={commute.commuteId}
                    commute={commute}
                    handleJoinRequest={handleJoinRequest}
                    getCommuteJoinStatus={getCommuteJoinStatus}
                    isLoading={loadingCommuteIds.has(commute.commuteId)}
                    userId={user?.userId}
                    isOwner={isOwner(user?.userId, commute.userProfile.userId)}
                    userProfileData={userProfile}
                    isFavourite={favouriteCommuteIds.includes(
                      commute.commuteId,
                    )}
                    onToggleFavourite={handleToggleFavourite}
                    showFavouriteButton={true}
                  />
                );
              })}
          </div>
        )}

        {filteredCommutes.length === 0 && (
          <div
            id="no-commutes-message"
            className="text-muted-foreground mt-8 text-center"
          >
            No commutes found matching your criteria. Try adjusting your
            filters.
          </div>
        )}
      </div>
      {showModal && selectedCommute && commutesLoaded && (
        <SelectedCommuteModal
          commute={selectedCommute}
          isOwner={isOwner(user?.userId, selectedCommute.userProfile.userId)}
          handleJoinRequest={handleJoinRequest}
          getCommuteJoinStatus={getCommuteJoinStatus}
          isLoading={loadingCommuteIds.has(selectedCommute.commuteId)}
          onClose={() => setShowModal(false)}
          joinedCommute={joinedCommutes.some(
            (joined) => joined.commuteId === selectedCommute.commuteId,
          )}
        />
      )}
    </WithSpinner>
  );
}

export default withAuth(DashboardParent);
