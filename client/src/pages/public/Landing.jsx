import React from 'react';
import SEO from '../../components/common/SEO';
import { buildOrganizationSchema, buildWebPageSchema, buildWebSiteSchema } from '../../utils/seoSchema';
import HeroSection from '../../components/landing/HeroSection';
import LiveAvailabilityStrip from '../../components/landing/LiveAvailabilityStrip';
import ImpactStats from '../../components/landing/ImpactStats';
import HowItWorks from '../../components/landing/HowItWorks';
import CompatibilityChart from '../../components/landing/CompatibilityChart';
import WhyBloodlink from '../../components/landing/WhyBloodlink';
import CtaBanner from '../../components/landing/CtaBanner';

const LANDING_TITLE = 'BloodLink | Donate Blood, Save Lives';
const LANDING_DESC = 'Directly connect with verified voluntary blood donors and check live blood availability across India.';

export default function Landing() {
  return (
    <div className="landing-page">
      <SEO
        title={LANDING_TITLE}
        description={LANDING_DESC}
        canonical="/"
        jsonLd={[
          buildOrganizationSchema(),
          buildWebSiteSchema(),
          buildWebPageSchema({ title: LANDING_TITLE, description: LANDING_DESC, path: '/' })
        ]}
      />
      <HeroSection />
      <LiveAvailabilityStrip />
      <ImpactStats />
      <HowItWorks />
      <CompatibilityChart />
      <WhyBloodlink />
      <CtaBanner />
    </div>
  );
}
