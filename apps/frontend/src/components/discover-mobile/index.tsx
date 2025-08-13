'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@components/common/avatar';
import { Button } from '@components/common/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@components/common/card';
import { Tabs, TabsContent } from '@components/common/tabs';
import WithSpinner from '@components/common/with-spinner';
import CommuteCard from '@components/commute-card';
import UserRating from '@components/user-rating';
import type { CommuteDetails } from '@lib/types/commute-combined';
import type { JoinRequestStatus } from '@lib/types/join-request';
import type { UserProfile } from '@lib/types/user-profile';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

interface DiscoverProps {
  userProfiles: UserProfile[];
  following: Set<string>;
  commutesCombined: CommuteDetails[];
  handleJoinRequest: (commuteId: number) => Promise<void>;
  getCommuteJoinStatus: (commuteId: number) => {
    joined: boolean;
    status: JoinRequestStatus | null;
  };
  loadingCommuteIds: Set<number>;
  userId?: string;
  joinedCommutes: CommuteDetails[];
  toggleFollow: (profile: UserProfile) => Promise<void>;
}

const DiscoverMobile = ({
  userProfiles,
  following,
  commutesCombined,
  handleJoinRequest,
  getCommuteJoinStatus,
  loadingCommuteIds,
  userId,
  joinedCommutes,
  toggleFollow,
}: DiscoverProps) => {
  const [currentUserIndex, setCurrentUserIndex] = useState(0);
  const [currentCommute, setCurrentCommute] = useState<CommuteDetails | null>(
    null,
  );
  const [followingUser, setFollowingUser] = useState<string | null>(null);
  const [direction, setDirection] = useState(0);

  const getMostRecentCommute = (profile: UserProfile) => {
    const userCommutes = commutesCombined.filter(
      (commute) => commute.userProfile.userId === profile.userId,
    );
    return userCommutes.length > 0
      ? userCommutes.reduce((prev, current) => {
          return new Date(prev.departureDateTime) <
            new Date(current.departureDateTime)
            ? prev
            : current;
        })
      : null;
  };

  const unfollowedUsers = useMemo(() => {
    return userProfiles.filter(
      (profile) =>
        !following.has(profile.userId) &&
        getMostRecentCommute(profile) !== null,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userProfiles, following]);

  const commuteMap = useMemo(() => {
    const map = new Map<string, CommuteDetails | null>();
    unfollowedUsers.forEach((profile) => {
      const mostRecentCommute = getMostRecentCommute(profile);
      map.set(profile.userId, mostRecentCommute);
    });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unfollowedUsers, commutesCombined]);

  useEffect(() => {
    if (unfollowedUsers.length > 0) {
      const initialCommute = commuteMap.get(unfollowedUsers[0].userId) || null;
      setCurrentCommute(initialCommute);
    }
  }, [unfollowedUsers, commuteMap]);

  useEffect(() => {
    if (unfollowedUsers.length > 0) {
      const interval = setInterval(() => {
        setDirection(1);
        setCurrentUserIndex((prevIndex) => {
          const nextIndex = (prevIndex + 1) % unfollowedUsers.length;
          setCurrentCommute(
            commuteMap.get(unfollowedUsers[nextIndex].userId) || null,
          );
          return nextIndex;
        });
      }, 10000);

      return () => clearInterval(interval);
    }
  }, [unfollowedUsers, commuteMap]);

  const handleManualNavigation = (dir: number) => {
    setDirection(dir);
    setCurrentUserIndex((prevIndex) => {
      const nextIndex =
        dir === -1
          ? prevIndex === 0
            ? unfollowedUsers.length - 1
            : prevIndex - 1
          : (prevIndex + 1) % unfollowedUsers.length;
      setCurrentCommute(
        commuteMap.get(unfollowedUsers[nextIndex].userId) || null,
      );
      return nextIndex;
    });
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.8,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.4,
      },
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 300 : -300,
      opacity: 0,
      scale: 0.8,
      transition: {
        duration: 0.4,
      },
    }),
  };

  if (!unfollowedUsers.length) {
    return (
      <TabsContent value="discover">
        <Card className="w-full rounded-md border border-gray-300 bg-gray-100 p-6 text-center shadow-md">
          <CardTitle className="text-lg font-semibold">
            No Unfollowed Users
          </CardTitle>
          <CardDescription>
            There are currently no users with commutes you haven&apos;t
            followed. Please check back later.
          </CardDescription>
        </Card>
      </TabsContent>
    );
  }

  if (!currentCommute) {
    return <WithSpinner isLoading={true} />;
  }

  const currentUser = unfollowedUsers[currentUserIndex];

  const handleFollow = async (profile: UserProfile) => {
    setFollowingUser(profile.userId);
    setTimeout(async () => {
      await toggleFollow(profile);
      setFollowingUser(null);
      const updatedUsers = unfollowedUsers.filter(
        (user) => user.userId !== profile.userId,
      );
      setCurrentUserIndex((prevIndex) =>
        Math.min(prevIndex, updatedUsers.length - 1),
      );
    }, 300);
  };

  return (
    <Tabs value="discover">
      <TabsContent value="discover">
        <div className="relative mx-auto flex min-h-[calc(100vh-12rem)] items-center justify-center py-6">
          <div className="relative w-full px-4">
            <AnimatePresence initial={false} custom={direction} mode="wait">
              <motion.div
                key={currentUser.userId}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                className={`transition-opacity duration-300 ${
                  followingUser === currentUser.userId
                    ? 'opacity-0'
                    : 'opacity-100'
                }`}
              >
                <Card className="mx-auto h-auto w-full max-w-md gap-0 p-0 shadow-lg">
                  <CardHeader className="rounded-t-lg bg-[linear-gradient(to_right,hsl(var(--primary)),hsl(var(--primary-alt)))] bg-gradient-to-r p-4">
                    <div className="relative flex flex-col items-center gap-2">
                      <Avatar className="size-16 rounded-full border-2 border-[hsl(var(--primary-foreground))]">
                        {currentUser.avatar && (
                          <AvatarImage
                            src={currentUser.avatar}
                            alt={`${currentUser.firstName}'s avatar`}
                          />
                        )}
                        <AvatarFallback className="flex items-center justify-center text-lg font-semibold text-black">
                          {(
                            currentUser.firstName[0] + currentUser.lastName[0]
                          ).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="text-center">
                        <CardTitle className="text-primary-foreground text-lg">
                          {`${currentUser.firstName} ${currentUser.lastName}`}
                        </CardTitle>
                        <CardDescription className="text-primary-foreground text-sm">
                          {currentUser.universities.universityName}
                        </CardDescription>
                        <div className="mt-1 flex justify-center">
                          <UserRating userId={currentUser.userId} />
                        </div>
                      </div>
                      <Button
                        variant="secondary"
                        size="default"
                        onClick={() => handleFollow(currentUser)}
                        className="mt-1 w-full max-w-[160px]"
                      >
                        Follow
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4">
                    <h1 className="mb-3 text-base font-semibold">
                      {currentUser.firstName}&#39;s Upcoming commute
                    </h1>
                    <CommuteCard
                      commute={currentCommute}
                      handleJoinRequest={handleJoinRequest}
                      getCommuteJoinStatus={getCommuteJoinStatus}
                      isLoading={loadingCommuteIds.has(
                        currentCommute.commuteId,
                      )}
                      userId={userId}
                      joinedCommute={joinedCommutes.some(
                        (joined) =>
                          joined.commuteId === currentCommute.commuteId,
                      )}
                    />
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>
            <div className="pointer-events-none fixed bottom-0 left-0 right-0 top-0">
              <div className="relative h-full w-full">
                <button
                  onClick={() => handleManualNavigation(-1)}
                  className="pointer-events-auto absolute left-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-md transition-all hover:bg-white active:scale-95"
                  aria-label="Previous user"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>

                <button
                  onClick={() => handleManualNavigation(1)}
                  className="pointer-events-auto absolute right-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-md transition-all hover:bg-white active:scale-95"
                  aria-label="Next user"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </TabsContent>
    </Tabs>
  );
};

export default DiscoverMobile;
