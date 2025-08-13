import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Section,
  Tailwind,
  Text,
} from '@react-email/components';
import * as React from 'react';

interface EmailTemplateProps {
  title: string;
  children?: React.ReactNode;
}

const EmailTemplate: React.FC<EmailTemplateProps> = ({ title, children }) => {
  return (
    <Html>
      <Head />
      <Tailwind>
        <Body className="bg-[#e6f7ef] p-4">
          <Container
            style={{
              marginLeft: 'auto',
              marginRight: 'auto',
              maxWidth: '40rem',
              overflow: 'hidden',
              borderRadius: '8px',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            }}
          >
            <Section
              className="bg-[#00c16a] p-6 text-center text-white"
              style={{ fontFamily: 'Arial, sans-serif' }}
            >
              <Heading as="h1" className="text-3xl font-bold">
                RideShareU
              </Heading>
              <Text className="text-lg text-[#e6f7ef]">
                Share rides with your fellow students
              </Text>
              <Heading as="h2" className="text-2xl font-bold">
                {title}
              </Heading>
            </Section>

            {children}

            <Section
              style={{
                height: '40px',
              }}
            />

            <Section
              style={{
                backgroundColor: '#e6f7ef',
                paddingLeft: '1.5rem',
                paddingRight: '1.5rem',
                paddingTop: '1rem',
                paddingBottom: '1rem',
                textAlign: 'center',
                fontSize: '0.875rem',
                color: '#00794d',
              }}
            >
              {' '}
              <Text className="text-gray-600">
                If you need to contact the RideShareU team, please use the
                information below.
              </Text>
              <Link
                href="https://rideshareu.live"
                className="text-[#00c16a] hover:underline"
              >
                RideShareU
              </Link>
              <Text>Queen&#39;s University Belfast</Text>
              <Text>Contact us: testermonitr@gmail.com</Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

export default EmailTemplate;
