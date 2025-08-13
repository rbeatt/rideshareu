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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@components/common/collapsible';
import { Input } from '@components/common/input';
import { TabsContent } from '@components/common/tabs';
import CommuteCard from '@components/commute-card';
import UserRating from '@components/user-rating';
import type { CommuteDetails } from '@lib/types/commute-combined';
import type { JoinRequestStatus } from '@lib/types/join-request';
import type { UserProfile } from '@lib/types/user-profile';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

interface SearchUsersProps {
  userProfiles: UserProfile[];
  following: Set<string>;
  toggleFollow: (profile: UserProfile) => Promise<void>;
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

function SearchUsers({
  userProfiles,
  following,
  toggleFollow,
  handleJoinRequest,
  getCommuteJoinStatus,
  loadingCommuteIds,
  userId,
  joinedCommutes,
  getUserCommutes,
}: SearchUsersProps) {
  const [expandedUsers, setExpandedUsers] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');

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

  const filteredUsers = userProfiles.filter((profile) => {
    const firstName = profile.firstName.toLowerCase();
    const lastName = profile.lastName.toLowerCase();
    const fullName = `${firstName} ${lastName}`;
    const searchLower = searchTerm.toLowerCase();

    return (
      searchLower !== '' &&
      (fullName.startsWith(searchLower) || firstName.startsWith(searchLower))
    );
  });

  return (
    <TabsContent value="search">
      <div className="mb-4 flex w-full">
        <Input
          type="text"
          placeholder="Search users..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-md border p-2"
        />
      </div>
      {searchTerm === '' ? (
        <Card className="w-full rounded-md border border-gray-300 bg-gray-100 p-6 text-center shadow-md">
          <CardTitle className="text-lg font-semibold">
            Start Searching
          </CardTitle>
          <CardDescription>
            Please enter a name in the search box above to find users.
          </CardDescription>
        </Card>
      ) : filteredUsers.length === 0 ? (
        <Card className="w-full rounded-md border border-gray-300 bg-gray-100 p-6 text-center shadow-md">
          <CardTitle className="text-lg font-semibold">
            No Results Found
          </CardTitle>
          <CardDescription>
            Sorry, no users matched your search. Please try a different name.
          </CardDescription>
        </Card>
      ) : (
        <motion.div layout className="flex flex-wrap gap-6">
          <AnimatePresence>
            {filteredUsers.map((profile) => (
              <motion.div
                key={profile.userId + '-motion-search'}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -10 }}
              >
                <Collapsible
                  key={profile.userId + '-collapsible'}
                  open={expandedUsers.has(profile.userId)}
                  onOpenChange={() => toggleUserExpansion(profile.userId)}
                >
                  <Card
                    className={`w-100 min-w-100 gap-0 rounded-lg py-0 shadow-md ${expandedUsers.has(profile.userId) ? 'w-auto' : 'w-100'}`}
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
                          onClick={() => toggleFollow(profile)}
                        >
                          {following.has(profile.userId)
                            ? 'Unfollow'
                            : 'Follow'}
                        </Button>
                      </div>
                      <CardTitle className="text-[hsl(var(--primary-foreground))]">
                        {profile.firstName} {profile.lastName}
                      </CardTitle>
                      <CardDescription className="text-[hsl(var(--primary-foreground))]">
                        {profile.universities.universityName}
                      </CardDescription>
                      <UserRating userId={profile.userId} />
                    </CardHeader>
                    <CollapsibleTrigger asChild>
                      <button className="flex w-full cursor-pointer items-center justify-center border-0 bg-transparent p-2 text-sm font-medium hover:bg-[hsl(var(--secondary))]">
                        {expandedUsers.has(profile.userId) ? (
                          <>
                            Hide Commutes <ChevronUp className="ml-2 size-4" />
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
                            {getUserCommutes(profile.userId).map((commute) => (
                              <CommuteCard
                                key={commute.commuteId + '-search'}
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
                            ))}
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

export default SearchUsers;
