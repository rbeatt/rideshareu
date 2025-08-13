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
import { TabsContent } from '@components/common/tabs';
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

const Discover = ({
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
      x: direction > 0 ? 500 : -500,
      scale: 0.7,
      opacity: 0,
      rotateY: direction > 0 ? 45 : -45,
      zIndex: 0,
    }),
    center: {
      x: 0,
      scale: 1,
      opacity: 1,
      rotateY: 0,
      zIndex: 2,
      transition: {
        duration: 0.5,
      },
    },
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
    <TabsContent value={'discover'}>
      <div className="perspective relative flex min-h-[110vh] w-full items-center justify-center">
        <div className="absolute left-8 top-1/2 z-10">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleManualNavigation(-1)}
            className="bg-background/80 size-12 rounded-full shadow-lg"
          >
            <ChevronLeft className="size-6" />
          </Button>
        </div>

        <div className="absolute right-8 top-1/2 z-10">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleManualNavigation(1)}
            className="bg-background/80 size-12 rounded-full shadow-lg"
          >
            <ChevronRight className="size-6" />
          </Button>
        </div>

        {(() => {
          const previousUser =
            unfollowedUsers[
              (currentUserIndex - 1 + unfollowedUsers.length) %
                unfollowedUsers.length
            ];

          const prevCommute = commuteMap.get(previousUser.userId) || null;

          return (
            <motion.div
              key={previousUser.userId + '-prev'}
              initial={{ x: -150, opacity: 0.6, scale: 0.85, rotateY: -15 }}
              animate={{ x: -80, opacity: 1, scale: 0.9, rotateY: -10 }}
              exit={{ x: -200, opacity: 0, scale: 0.8, rotateY: -20 }}
              transition={{ duration: 0.5 }}
              className="-translate-x-1/6 absolute left-4 top-1/2 -translate-y-1/2 transform-gpu"
            >
              <Card className="rotate-y-[-45deg] pointer-events-none w-[500px] scale-75 gap-0 p-0 opacity-30">
                <CardHeader className="rounded-t-lg bg-[linear-gradient(to_right,hsl(var(--primary)),hsl(var(--primary-alt)))] p-6">
                  <div className="relative flex flex-col items-center gap-4">
                    <Avatar className="size-16 rounded-full border-2 border-[hsl(var(--primary-foreground))]">
                      {previousUser?.avatar && (
                        <AvatarImage
                          src={previousUser.avatar}
                          alt="Previous user avatar"
                        />
                      )}
                      <AvatarFallback className="flex items-center justify-center text-2xl font-semibold text-black">
                        {(
                          previousUser?.firstName[0] + previousUser?.lastName[0]
                        ).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-center">
                      <CardTitle className="text-2xl text-[hsl(var(--primary-foreground))]">
                        {`${previousUser?.firstName} ${previousUser?.lastName}`}
                      </CardTitle>
                      <CardDescription className="text-lg text-[hsl(var(--primary-foreground))]">
                        {previousUser?.universities.universityName}
                      </CardDescription>
                      <div className="mt-1 flex justify-center">
                        <UserRating userId={previousUser.userId} />
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={() => handleFollow(currentUser)}
                    >
                      Follow
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="mb-6">
                  <h1 className="mb-6 mt-6 text-xl font-semibold">
                    {previousUser.firstName}&#39;s Upcoming commute
                  </h1>
                  {prevCommute && (
                    <CommuteCard
                      commute={prevCommute}
                      handleJoinRequest={handleJoinRequest}
                      getCommuteJoinStatus={getCommuteJoinStatus}
                      isLoading={loadingCommuteIds.has(prevCommute.commuteId)}
                      userId={userId}
                      joinedCommute={joinedCommutes.some(
                        (joined) => joined.commuteId === prevCommute.commuteId,
                      )}
                    />
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })()}

        {(() => {
          const nextUser =
            unfollowedUsers[
              (currentUserIndex + 1 + unfollowedUsers.length) %
                unfollowedUsers.length
            ];

          const nextCommute = commuteMap.get(nextUser.userId) || null;

          return (
            <motion.div
              key={nextUser.userId + '-next'}
              initial={{ x: 150, opacity: 0.6, scale: 0.85, rotateY: 15 }}
              animate={{ x: 80, opacity: 1, scale: 0.9, rotateY: 10 }}
              exit={{ x: 200, opacity: 0, scale: 0.8, rotateY: 20 }}
              transition={{ duration: 0.5 }}
              className="translate-x-1/6 absolute right-4 top-1/2 -translate-y-1/2 transform-gpu"
            >
              <Card className="rotate-y-[45deg] pointer-events-none w-[500px] scale-75 gap-0 p-0 opacity-30">
                <CardHeader className="rounded-t-lg bg-[linear-gradient(to_right,hsl(var(--primary)),hsl(var(--primary-alt)))] p-6">
                  <div className="relative flex flex-col items-center gap-4">
                    <Avatar className="size-16 rounded-full border-2 border-[hsl(var(--primary-foreground))]">
                      {nextUser?.avatar && (
                        <AvatarImage
                          src={nextUser.avatar}
                          alt="Previous user avatar"
                        />
                      )}
                      <AvatarFallback className="flex items-center justify-center text-2xl font-semibold text-black">
                        {(
                          nextUser?.firstName[0] + nextUser?.lastName[0]
                        ).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-center">
                      <CardTitle className="text-2xl text-[hsl(var(--primary-foreground))]">
                        {`${nextUser?.firstName} ${nextUser?.lastName}`}
                      </CardTitle>
                      <CardDescription className="text-lg text-[hsl(var(--primary-foreground))]">
                        {nextUser?.universities.universityName}
                      </CardDescription>
                      <div className="mt-1 flex justify-center">
                        <UserRating userId={nextUser.userId} />
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={() => handleFollow(currentUser)}
                    >
                      Follow
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="mb-6">
                  <h1 className="mb-6 mt-6 text-xl font-semibold">
                    {nextUser.firstName}&#39;s Upcoming commute
                  </h1>
                  {nextCommute && (
                    <CommuteCard
                      commute={nextCommute}
                      handleJoinRequest={handleJoinRequest}
                      getCommuteJoinStatus={getCommuteJoinStatus}
                      isLoading={loadingCommuteIds.has(nextCommute.commuteId)}
                      userId={userId}
                      joinedCommute={joinedCommutes.some(
                        (joined) => joined.commuteId === nextCommute.commuteId,
                      )}
                    />
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })()}

        {currentUser && (
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={currentUser.userId}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transform-gpu transition-opacity duration-300 ${
                followingUser === currentUser.userId
                  ? 'opacity-0'
                  : 'opacity-100'
              }`}
            >
              <Card className="h-auto w-full max-w-xs gap-0 p-0 sm:max-w-sm md:max-w-md lg:max-w-lg xl:max-w-2xl">
                <CardHeader className="rounded-t-lg bg-[linear-gradient(to_right,hsl(var(--primary)),hsl(var(--primary-alt)))] py-6">
                  <div className="relative flex flex-col items-center gap-4">
                    <Avatar className="size-24 rounded-full border-2 border-[hsl(var(--primary-foreground))]">
                      {currentUser.avatar && (
                        <AvatarImage
                          src={currentUser.avatar}
                          alt={`${currentUser.firstName}'s avatar`}
                        />
                      )}
                      <AvatarFallback className="flex items-center justify-center text-2xl font-semibold text-black">
                        {(
                          currentUser.firstName[0] + currentUser.lastName[0]
                        ).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-center">
                      <CardTitle className="text-2xl text-[hsl(var(--primary-foreground))]">
                        {`${currentUser.firstName} ${currentUser.lastName}`}
                      </CardTitle>
                      <CardDescription className="text-lg text-[hsl(var(--primary-foreground))]">
                        {currentUser.universities.universityName}
                      </CardDescription>
                      <div className="mt-2 flex justify-center">
                        <UserRating userId={currentUser.userId} />
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={() => handleFollow(currentUser)}
                    >
                      Follow
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="mb-6">
                  <h1 className="mb-6 mt-6 text-xl font-semibold">
                    {currentUser.firstName}&#39;s Upcoming commute
                  </h1>
                  <CommuteCard
                    commute={currentCommute}
                    handleJoinRequest={handleJoinRequest}
                    getCommuteJoinStatus={getCommuteJoinStatus}
                    isLoading={loadingCommuteIds.has(currentCommute.commuteId)}
                    userId={userId}
                    joinedCommute={joinedCommutes.some(
                      (joined) => joined.commuteId === currentCommute.commuteId,
                    )}
                  />
                </CardContent>
              </Card>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </TabsContent>
  );
};

export default Discover;
