import React from 'react';
import Accordion from 'react-bootstrap/Accordion';
import InfoLayout from '../../components/layout/InfoLayout';

const faqItems = [
  { q: 'Who is eligible to donate blood on Bloodlink?', a: 'Any healthy individual between 18 and 65 years old weighing at least 45 kg, with hemoglobin above 12.5 g/dL and no acute medical infections or recent major surgeries.' },
  { q: 'Is there any fee or payment for requesting or donating blood?', a: 'Strictly NO. Under Indian law (National Blood Policy and Drugs & Cosmetics Act), buying or selling blood is a criminal offense. Bloodlink is 100% voluntary and free of charge.' },
  { q: 'How is my private phone number and contact data protected?', a: 'Donor contact numbers are never displayed publicly. Phone details are only revealed when a direct match is confirmed between donor and patient by an authorized hospital coordinator.' },
  { q: 'How often can I donate whole blood?', a: 'Healthy male donors may donate every 90 days (3 months), and female donors every 120 days (4 months).' },
  { q: 'What happens after a patient submits an emergency request?', a: 'Our hyper-local matching engine alerts registered donors in the vicinity whose blood group is compatible. Donors can accept immediately to trigger hospital coordination.' },
  { q: 'Can I donate if I recently got a tattoo or piercing?', a: 'A standard temporary deferral of 6 to 12 months is medically required following tattoos, body piercings, or acupuncture before you can donate blood.' },
  { q: 'How does Bloodlink verify donor records?', a: 'Donations are confirmed against hospital donation receipts or blood bank logs validated by clinical administrators before stock badges update.' },
  { q: 'What should I do if a patient needs blood immediately within minutes?', a: 'Always alert hospital emergency staff first and call 112 or local emergency services. Bloodlink coordinates voluntary donors rapidly but is not a substitute for clinical emergency triage.' },
  { q: 'Can I delete or edit my donor profile at any time?', a: 'Yes. In compliance with the Digital Personal Data Protection Act 2023, you retain complete rights to edit, anonymize, or permanently delete your account.' },
  { q: 'Can diabetics donate blood?', a: 'Persons with diabetes on oral medications whose blood sugar levels are well controlled may donate, provided they do not require insulin injections and have no organ complications.' },
  { q: 'How do I report suspicious requests or misconduct?', a: 'You can report any suspicious or commercial activity via our Contact page or directly to our Grievance Officer.' },
  { q: 'Does donating blood make me weak?', a: 'No. The body naturally replenishes the fluid volume within 24 to 48 hours, and red blood cells are fully restored within a few weeks.' }
];

export default function FaqPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a
      }
    }))
  };

  return (
    <InfoLayout
      title="Frequently Asked Questions"
      subtitle="Find answers to common questions about donating, requesting blood, safety, and privacy."
      canonical="/faq"
      metaDescription="Frequently asked questions about voluntary blood donation, patient emergency requests, and privacy on Bloodlink."
    >
      <script type="application/ld+json">
        {JSON.stringify(faqSchema)}
      </script>

      <Accordion defaultActiveKey="0" className="mb-4">
        {faqItems.map((item, index) => (
          <Accordion.Item eventKey={String(index)} key={item.q} className="border-bottom">
            <Accordion.Header>
              <span className="fw-semibold text-dark">{item.q}</span>
            </Accordion.Header>
            <Accordion.Body className="text-muted small">
              {item.a}
            </Accordion.Body>
          </Accordion.Item>
        ))}
      </Accordion>
    </InfoLayout>
  );
}
