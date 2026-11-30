import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import SEO from '../../components/common/SEO';
import GlareCard from '../../components/ui/GlareCard';
import AnimatedContent from '../../components/ui/AnimatedContent';

export default function DonorHomePage() {
  const { user } = useAuth();
  return (
    <div className="container app-container py-5">
      <SEO
        title="Find Verified Donors | BloodLink"
        description="Connect with verified voluntary blood donors while keeping personal donor contact details protected."
        noindex
      />
      <AnimatedContent>
        <GlareCard className="text-center mx-auto p-4 p-md-5 overflow-hidden" style={{ maxWidth: 680 }}>
          <img
            src="/BLOOD DONATION.webp"
            alt="Voluntary Blood Donors"
            width="505"
            height="612"
            loading="lazy"
            decoding="async"
            className="img-fluid rounded-3 mb-4 shadow-sm w-100"
            style={{ maxWidth: '100%', height: 'auto', maxHeight: '220px', objectFit: 'cover' }}
          />
          <h1 className="h3 fw-bold mb-2">Find Verified Donors</h1>
          <p className="text-muted mb-4">
            Donor identities and contact numbers remain securely masked until an emergency match is validated by hospital coordinators.
          </p>
          {user?.role === 'patient' ? (
            <Link to="/patient/dashboard" className="btn btn-blood-primary btn-shine-sweep px-4 py-2">
              View Available Offers
            </Link>
          ) : (
            <div className="d-flex justify-content-center gap-3">
              <Link to="/login" className="btn btn-blood-secondary px-4 py-2">
                Login
              </Link>
              <Link to="/register" className="btn btn-blood-primary btn-shine-sweep px-4 py-2">
                Create Account
              </Link>
            </div>
          )}
        </GlareCard>
      </AnimatedContent>
    </div>
  );
}
