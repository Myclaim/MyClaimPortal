import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import markup from './contact/contactMarkup.html?raw';
import { initContact } from './contact/initContact';
import './contact/contact.css';

/*
 * Public "Contact Us" page, ported 1:1 from the "MCI FINAL ALL" /
 * "MOBILE COMPITABLE WEBSITE" prototype: static markup in
 * contact/contactMarkup.html, scoped styles in contact/contact.css and the
 * behaviour (live office-hours badge, enquiry form, etc.) in
 * contact/initContact.js.
 */
const FONTS_ID = 'mci-home-fonts';
const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';

async function submitQuery(data) {
  const [firstName, ...rest] = (data.name || '').trim().split(/\s+/);
  await api.post('/leads/public', {
    firstName,
    lastName: rest.join(' '),
    email: data.email,
    mobile: data.contact,
    phone: data.contact,
    serviceInterest: data.topic || 'General Enquiry',
    notes: `Captured from Contact Us form: ${data.name}${data.email ? ` (${data.email})` : ''} | Topic: ${data.topic || '-'} | Query: ${data.mes}`,
  });
}

export default function ContactPage({ onOpenLogin }) {
  const rootRef = useRef(null);
  const navigate = useNavigate();
  const loginRef = useRef(onOpenLogin);
  loginRef.current = onOpenLogin;

  useEffect(() => {
    if (!document.getElementById(FONTS_ID)) {
      const link = document.createElement('link');
      link.id = FONTS_ID;
      link.rel = 'stylesheet';
      link.href = FONTS_HREF;
      document.head.appendChild(link);
    }
    const prevTitle = document.title;
    document.title = 'Contact Us | MyClaim India – Call, WhatsApp or Visit Our Surat Office';

    const cleanup = initContact(rootRef.current, {
      html: markup,
      navigate,
      onOpenLogin: () => loginRef.current && loginRef.current(),
      submitQuery,
    });
    return () => {
      cleanup();
      document.title = prevTitle;
    };
  }, [navigate]);

  return <div className="mci-contact" ref={rootRef} />;
}
