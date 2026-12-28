import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import markup from './contact/contactMarkup.html?raw';
import { initContact } from './contact/initContact';
import './contact/contact.css';
import { submitWebsiteLead, subscribeNewsletter } from './shared/forms';
import { mountSceneArt } from './shared/sceneArt';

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

// Enquiry form -> Lead Centre, with every field kept.
async function submitQuery(data) {
  await submitWebsiteLead({
    name: data.name,
    email: data.email,
    countryCode: data.prefix,
    mobile: data.contact,
    city: data.city,
    serviceInterest: data.topic || 'General Enquiry',
    category: data.topic || 'General Enquiry',
    message: data.mes,
    source: 'Website · Contact Us form',
    formData: data,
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
      subscribe: (email) => subscribeNewsletter(email, 'Website · Contact footer'),
    });
    const stopSceneArt = mountSceneArt(rootRef.current);
    return () => {
      stopSceneArt();
      cleanup();
      document.title = prevTitle;
    };
  }, [navigate]);

  return <div className="mci-contact" ref={rootRef} />;
}
