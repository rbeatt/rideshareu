'use client';

import { Tabs, TabsList, TabsTrigger } from '@components/common/tabs';
import WithSpinner from '@components/common/with-spinner';
import Discover from '@components/discover';
import DiscoverMobile from '@components/discover-mobile';
import FollowedUsers from '@components/followed-users';
import withAuth from '@components/protected-route';
import SearchUsers from '@components/search-users';
import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { useCommute } from '@lib/context/commute-context';
import { useFollow } from '@lib/context/follow-context';
import { useJoinRequest } from '@lib/context/join-request-context';
import { useProfile } from '@lib/context/profile-context';
import { useToast } from '@lib/context/toast-context';
import {
  type JoinRequest,
  type JoinRequestStatus,
  JoinRequestType,
} from '@lib/types/join-request';
import { ToastType } from '@lib/types/toast';
import type { UserProfile } from '@lib/types/user-profile';
import { useEffect, useState } from 'react';

function Following() {
  const { getAllUsers } = useProfile();
  const {
    commutesCombined,
    joinedCommutes,
    getJoinedCommutes,
    getCommutesCombined,
  } = useCommute();
  const { getFollowing, addFollowing, removeFollowing } = useFollow();

  const [userProfiles, setUserProfiles] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user, getUser } = useAuth();
  const { addToast } = useToast();
  const { createJoinRequest, fetchRequests, requests } = useJoinRequest();
  const [following, setFollowing] = useState(new Set<string>());
  const [loadingCommuteIds, setLoadingCommuteIds] = useState<Set<number>>(
    new Set(),
  );
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    handleResize();

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      const [userResponse] = await Promise.all([
        getUser(),
        getCommutesCombined(),
      ]);
      if (userResponse.success && userResponse.user) {
        const { userId } = userResponse.user;
        try {
          const [followResponse, allUserResponse] = await Promise.all([
            getFollowing(userId),
            getAllUsers(userId),
          ]);
          if (allUserResponse.profiles) {
            setUserProfiles(allUserResponse.profiles);
          }
          if (followResponse.following) {
            setFollowing(new Set(followResponse.following));
          }
          await Promise.all([
            getJoinedCommutes(userResponse.user.userId),
            fetchRequests(
              userResponse.user.userId,
              JoinRequestType.PARTICIPANT,
            ),
          ]);
        } catch (error) {
          addToast(Notifications.PROFILE.FETCH_ERROR, ToastType.ERROR);
          console.log(error);
        }
      }
      setIsLoading(false);
    };

    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const toggleFollow = async (profile: UserProfile) => {
    try {
      if (user) {
        if (following.has(profile.userId)) {
          const response = await removeFollowing(user.userId, profile.userId);
          if (response.success) {
            setFollowing((prev) => {
              const updated = new Set(prev);
              updated.delete(profile.userId);
              return updated;
            });

            addToast(
              Notifications.PROFILE.UNFOLLOW_SUCCESS(profile.firstName),
              ToastType.SUCCESS,
            );
          } else {
            addToast(Notifications.PROFILE.FOLLOW_ERROR, ToastType.ERROR);
          }
        } else {
          const response = await addFollowing(user.userId, profile.userId);
          if (response.success) {
            setFollowing((prev) => new Set(prev).add(profile.userId));
            addToast(
              Notifications.PROFILE.FOLLOW_SUCCESS(profile.firstName),
              ToastType.SUCCESS,
            );
          } else {
            addToast(Notifications.PROFILE.FOLLOW_ERROR, ToastType.ERROR);
          }
        }
      }
    } catch (error) {
      addToast(Notifications.PROFILE.FOLLOW_ERROR, ToastType.ERROR);
      console.log(error);
    }
  };

  const getUserCommutes = (userId: string) => {
    return commutesCombined.filter(
      (commute) => commute.userProfile.userId === userId,
    );
  };

  return (
    <WithSpinner isLoading={isLoading}>
      <div id="following-page" className="container mx-auto p-4">
        <Tabs defaultValue="discover">
          <TabsList className="mb-4 flex w-full flex-row space-x-2 overflow-x-auto whitespace-nowrap sm:space-x-6">
            <TabsTrigger
              id="tab-discover"
              value="discover"
              className="flex-1 text-center"
            >
              Discover
            </TabsTrigger>
            <TabsTrigger
              id="tab-following"
              value="following"
              className="flex-1 text-center"
            >
              Following
            </TabsTrigger>
            <TabsTrigger
              id="tab-search"
              value="search"
              className="flex-1 text-center"
            >
              Search
            </TabsTrigger>
          </TabsList>
          <SearchUsers
            userProfiles={userProfiles}
            following={following}
            toggleFollow={toggleFollow}
            handleJoinRequest={handleJoinRequest}
            getCommuteJoinStatus={getCommuteJoinStatus}
            loadingCommuteIds={loadingCommuteIds}
            joinedCommutes={joinedCommutes}
            getUserCommutes={getUserCommutes}
          />
          <FollowedUsers
            userProfiles={userProfiles}
            following={following}
            onUnfollow={toggleFollow}
            getCommuteJoinStatus={getCommuteJoinStatus}
            handleJoinRequest={handleJoinRequest}
            loadingCommuteIds={loadingCommuteIds}
            joinedCommutes={joinedCommutes}
            getUserCommutes={getUserCommutes}
          />
          {isMobile ? (
            <DiscoverMobile
              userProfiles={userProfiles}
              following={following}
              commutesCombined={commutesCombined}
              getCommuteJoinStatus={getCommuteJoinStatus}
              handleJoinRequest={handleJoinRequest}
              loadingCommuteIds={loadingCommuteIds}
              joinedCommutes={joinedCommutes}
              toggleFollow={toggleFollow}
            />
          ) : (
            <Discover
              userProfiles={userProfiles}
              following={following}
              commutesCombined={commutesCombined}
              getCommuteJoinStatus={getCommuteJoinStatus}
              handleJoinRequest={handleJoinRequest}
              loadingCommuteIds={loadingCommuteIds}
              joinedCommutes={joinedCommutes}
              toggleFollow={toggleFollow}
            />
          )}
        </Tabs>
      </div>
    </WithSpinner>
  );
}

export default withAuth(Following);
