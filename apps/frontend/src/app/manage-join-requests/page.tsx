'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@components/common/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@components/common/tabs';
import WithSpinner from '@components/common/with-spinner';
import withAuth from '@components/protected-route';
import TabContent from '@components/request-tab-content';
import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { useJoinRequest } from '@lib/context/join-request-context';
import { useToast } from '@lib/context/toast-context';
import { JoinRequestType } from '@lib/types/join-request';
import { ToastType } from '@lib/types/toast';
import { useEffect, useState } from 'react';

function ManageJoinRequests() {
  const { requests, fetchRequests } = useJoinRequest();
  const { getUser } = useAuth();
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRequests = async () => {
      setLoading(true);
      try {
        const userData = await getUser();
        if (!userData.user) {
          addToast(Notifications.PROFILE.FETCH_ERROR, ToastType.ERROR);
          return;
        }

        const userId = userData.user.userId || '';
        await Promise.all([
          fetchRequests(userId, JoinRequestType.ORGANISER),
          fetchRequests(userId, JoinRequestType.PARTICIPANT),
        ]);
      } catch (error) {
        console.error(
          `loadRequests: Failed to load join requests. This may be due to a network issue, invalid user session, or API error. Details:`,
          error,
        );
        addToast(Notifications.JOIN_REQUEST.FETCH_ERROR, ToastType.ERROR);
      } finally {
        setLoading(false);
      }
    };

    loadRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <WithSpinner isLoading={loading}>
      <div
        id="manage-join-requests-page"
        className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8"
      >
        <Card id="manage-join-requests-card">
          <CardHeader>
            <CardTitle id="manage-join-requests-title">
              Manage Join Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="organiser" id="manage-join-requests-tabs">
              <TabsList className="mb-4 flex w-full flex-row space-x-6 overflow-x-auto whitespace-nowrap">
                <TabsTrigger
                  id="tab-organiser"
                  value="organiser"
                  className="w-auto text-center sm:w-1/2"
                >
                  Requests to Approve
                </TabsTrigger>
                <TabsTrigger
                  id="tab-participant"
                  value="participant"
                  className="w-auto text-center sm:w-1/2"
                >
                  Requests Made
                </TabsTrigger>
              </TabsList>

              <TabsContent value="organiser" id="organiser-content">
                <Tabs defaultValue="pending" id="organiser-tabs">
                  <TabsList className="mb-4 flex w-full flex-row space-x-6 overflow-x-auto whitespace-nowrap">
                    <TabsTrigger
                      id="organiser-pending"
                      value="pending"
                      className="w-auto text-center sm:flex-1"
                    >
                      Pending
                    </TabsTrigger>
                    <TabsTrigger
                      id="organiser-approved"
                      value="approved"
                      className="w-auto text-center sm:flex-1"
                    >
                      Approved
                    </TabsTrigger>
                    <TabsTrigger
                      id="organiser-rejected"
                      value="rejected"
                      className="w-auto text-center sm:flex-1"
                    >
                      Rejected
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="pending" id="organiser-pending-content">
                    <TabContent
                      requests={requests.organiser.pending}
                      requestType={JoinRequestType.ORGANISER}
                    />
                  </TabsContent>
                  <TabsContent value="approved" id="organiser-approved-content">
                    <TabContent
                      requests={requests.organiser.approved}
                      requestType={JoinRequestType.ORGANISER}
                    />
                  </TabsContent>
                  <TabsContent value="rejected" id="organiser-rejected-content">
                    <TabContent
                      requests={requests.organiser.rejected}
                      requestType={JoinRequestType.ORGANISER}
                    />
                  </TabsContent>
                </Tabs>
              </TabsContent>

              <TabsContent value="participant" id="participant-content">
                <Tabs defaultValue="pending" id="participant-tabs">
                  <TabsList className="mb-4 flex w-full flex-row space-x-6 overflow-x-auto whitespace-nowrap">
                    <TabsTrigger
                      id="participant-pending"
                      value="pending"
                      className="w-auto text-center sm:flex-1"
                    >
                      Pending{' '}
                    </TabsTrigger>
                    <TabsTrigger
                      id="participant-approved"
                      value="approved"
                      className="w-auto text-center sm:flex-1"
                    >
                      Approved
                    </TabsTrigger>
                    <TabsTrigger
                      id="participant-rejected"
                      value="rejected"
                      className="w-auto text-center sm:flex-1"
                    >
                      Rejected
                    </TabsTrigger>
                    <TabsTrigger
                      id="participant-cancelled"
                      value="cancelled"
                      className="w-auto text-center sm:flex-1"
                    >
                      Cancelled
                    </TabsTrigger>
                    <TabsTrigger
                      id="participant-expired"
                      value="expired"
                      className="w-auto text-center sm:flex-1"
                    >
                      Expired
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="pending" id="participant-pending-content">
                    <TabContent
                      requests={requests.participant.pending}
                      requestType={JoinRequestType.PARTICIPANT}
                    />
                  </TabsContent>
                  <TabsContent
                    value="approved"
                    id="participant-approved-content"
                  >
                    <TabContent
                      requests={requests.participant.approved}
                      requestType={JoinRequestType.PARTICIPANT}
                    />
                  </TabsContent>
                  <TabsContent
                    value="rejected"
                    id="participant-rejected-content"
                  >
                    <TabContent
                      requests={requests.participant.rejected}
                      requestType={JoinRequestType.PARTICIPANT}
                    />
                  </TabsContent>
                  <TabsContent
                    value="cancelled"
                    id="participant-cancelled-content"
                  >
                    <TabContent
                      requests={requests.participant.cancelled || []}
                      requestType={JoinRequestType.PARTICIPANT}
                    />
                  </TabsContent>
                  <TabsContent value="expired" id="participant-expired-content">
                    <TabContent
                      requests={requests.participant.expired || []}
                      requestType={JoinRequestType.PARTICIPANT}
                    />
                  </TabsContent>
                </Tabs>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </WithSpinner>
  );
}

export default withAuth(ManageJoinRequests);
