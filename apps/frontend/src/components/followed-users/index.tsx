'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@components/common/avatar';
import { Button } from '@components/common/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@components/common/collapsible';
import { TabsContent } from '@components/common/tabs';
import CommuteCard from '@components/commute-card';
import UserRating from '@components/user-rating';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@components/common/card';
import type { CommuteDetails } from '@lib/types/commute-combined';
import type { JoinRequestStatus } from '@lib/types/join-request';
import type { UserProfile } from '@lib/types/user-profile';
import { AnimatePresence, motion } from 'framer-motion';

interface FollowedUsersProps {
  userProfiles: UserProfile[];
  following: Set<string>;
  onUnfollow: (profile: UserProfile) => Promise<void>;
  handleJoinRequest: (commuteId: number) => Promise<void>;
  getCommuteJoinStatus: (commuteId: number) => {
    joined: boolean;
    status: JoinRequestStatus | null;
  };
  loadingCommuteIds: Set<number>;
  userId?: string;
  joinedCommutes: CommuteDetails[];
  getUserCommutes: (userId: string) => CommuteDetails[];
}

function FollowedUsers({
  userProfiles,
  following,
  onUnfollow,
  handleJoinRequest,
  getCommuteJoinStatus,
  loadingCommuteIds,
  userId,
  joinedCommutes,
  getUserCommutes,
}: FollowedUsersProps) {
  const [expandedUsers, setExpandedUsers] = useState<Set<string>>(new Set());
  const [unfollowingUser, setUnfollowingUser] = useState<string | null>(null);

  const toggleUserExpansion = (userId: string) => {
    setExpandedUsers((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(userId)) {
        newSet.delete(userId);
      } else {
        newSet.add(userId);
      }
      return newSet;
    });
  };

  const handleUnfollow = async (profile: UserProfile) => {
    setUnfollowingUser(profile.userId);
    setTimeout(async () => {
      await onUnfollow(profile);
      setUnfollowingUser(null);
    }, 50);
  };

  return (
    <TabsContent id="followed-users-content" value="following">
      {userProfiles.filter((profile) => following.has(profile.userId))
        .length === 0 ? (
        <Card
          id="no-followed-users"
          className="w-full rounded-md border border-gray-300 bg-gray-100 p-6 text-center shadow-md"
        >
          <CardTitle
            id="no-followed-users-heading"
            className="text-lg font-semibold"
          >
            No Followed Users
          </CardTitle>
          <CardDescription>
            You haven&apos;t followed any users yet. To start following, use the
            Discover or Search tabs
          </CardDescription>
        </Card>
      ) : (
        <motion.div layout className="flex flex-wrap gap-6">
          <AnimatePresence>
            {userProfiles
              .filter((profile) => following.has(profile.userId))
              .sort((a, b) => {
                const nameA = `${a.firstName} ${a.lastName}`.toLowerCase();
                const nameB = `${b.firstName} ${b.lastName}`.toLowerCase();
                return nameA.localeCompare(nameB);
              })
              .map((profile) => (
                <motion.div
                  id={profile.userId + '-motion-followed'}
                  key={profile.userId + '-motion-followed'}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -10 }}
                  className={`transition-opacity duration-300 ${
                    unfollowingUser === profile.userId
                      ? 'opacity-0'
                      : 'opacity-100'
                  }`}
                >
                  <Collapsible
                    key={profile.userId + '-collapsible'}
                    open={expandedUsers.has(profile.userId)}
                    onOpenChange={() => toggleUserExpansion(profile.userId)}
                  >
                    <Card
                      className={`gap-0 rounded-lg py-0 shadow-md transition-opacity duration-300 ${
                        unfollowingUser === profile.userId
                          ? 'opacity-0'
                          : 'opacity-100'
                      } ${expandedUsers.has(profile.userId) ? 'w-auto' : 'w-100'} min-w-100`}
                    >
                      <CardHeader className="rounded-t-lg bg-[linear-gradient(to_right,hsl(var(--primary)),hsl(var(--primary-alt)))] py-6">
                        <div className="mb-4 flex items-center justify-between">
                          <Avatar className="size-20 rounded-full border-2 border-[hsl(var(--primary-foreground))]">
                            {profile.avatar && (
                              <AvatarImage
                                src={profile.avatar}
                                alt={`${profile.firstName} ${profile.lastName}'s avatar`}
                              />
                            )}
                            <AvatarFallback className="flex items-center justify-center text-2xl font-semibold text-black">
                              {profile.firstName[0] + profile.lastName[0]}
                            </AvatarFallback>
                          </Avatar>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleUnfollow(profile)}
                          >
                            Unfollow
                          </Button>
                        </div>
                        <div className="space-y-1">
                          <CardTitle className="text-[hsl(var(--primary-foreground))]">
                            {profile.firstName} {profile.lastName}
                          </CardTitle>
                          <CardDescription className="text-[hsl(var(--primary-foreground))]">
                            {profile.universities.universityName}
                          </CardDescription>
                          <UserRating userId={profile.userId} />
                        </div>
                      </CardHeader>
                      <CollapsibleTrigger asChild>
                        <button className="flex w-full cursor-pointer items-center justify-center border-0 bg-transparent p-2 text-sm font-medium hover:bg-[hsl(var(--secondary))]">
                          {expandedUsers.has(profile.userId) ? (
                            <>
                              Hide Commutes
                              <ChevronUp className="ml-2 size-4" />
                            </>
                          ) : (
                            <>
                              Show Commutes
                              <ChevronDown className="ml-2 size-4" />
                            </>
                          )}
                        </button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="mb-6">
                        <CardContent>
                          <h4 className="mb-4 text-lg font-semibold">
                            Upcoming Commutes
                          </h4>
                          {getUserCommutes(profile.userId).length > 0 ? (
                            <div className="grid grid-cols-1 flex-wrap gap-6 md:grid-cols-2 lg:grid-cols-3">
                              {getUserCommutes(profile.userId).map(
                                (commute) => (
                                  <CommuteCard
                                    key={commute.commuteId + '-followed'}
                                    commute={commute}
                                    handleJoinRequest={handleJoinRequest}
                                    getCommuteJoinStatus={getCommuteJoinStatus}
                                    isLoading={loadingCommuteIds.has(
                                      commute.commuteId,
                                    )}
                                    userId={userId}
                                    joinedCommute={joinedCommutes.some(
                                      (joined) =>
                                        joined.commuteId === commute.commuteId,
                                    )}
                                  />
                                ),
                              )}
                            </div>
                          ) : (
                            <p>No current commutes found for this user.</p>
                          )}
                        </CardContent>
                      </CollapsibleContent>
                    </Card>
                  </Collapsible>
                </motion.div>
              ))}
          </AnimatePresence>
        </motion.div>
      )}
    </TabsContent>
  );
}

export default FollowedUsers;
