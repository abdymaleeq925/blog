import { useState, useRef } from 'react';
import { toast } from 'react-toastify';
import { Accordion, AccordionDetails, AccordionSummary, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/esm/Add';
import RemoveIcon from '@mui/icons-material/esm/Remove';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';

import { Button } from '../components/ui/Button';
import { SocialLinks } from '../components/Footer';
import Seo from '../components/Seo';
import { API_URL, CONTACT_EMAIL, OFFICE_ADDRESS } from '../utils/constants';

import exploreIcon from '../assets/icons/exploreIcon.svg';
import getInTouchIcon from '../assets/icons/getInTouchIcon.svg';
import faqIcon from '../assets/icons/faqIcon.svg';

import '../styles/contacts.scss';

const PHONE_DISPLAY = '+90 (546) 827-0923';
const PHONE_WHATSAPP = '905468270923';

const TEMPLATE =
  'Hello!\n\nMy name is [your name]\nYour message:\n[enter your message]\n\nHave a nice day!';

const EMPTY_FORM = { firstName: '', lastName: '', email: '', phoneNumber: '', message: '' };

const FAQ = [
  {
    question: 'What is AI?',
    answer:
      'AI stands for Artificial Intelligence, which refers to the simulation of human intelligence in machines. It enables them to perform tasks like problem-solving, learning, and decision-making.',
  },
  {
    question: 'How can I watch your videos?',
    answer:
      'Our videos are taken from YouTube, and watching them is very simple: just click on the "Watch Video" button — it will open the full video in a new browser tab directly on YouTube.',
  },
  {
    question: 'How can I create a blog post?',
    answer:
      'To create a blog post, you need to be registered and logged in. Once logged in, navigate to the "Create Post" section where you can write your article, add a title, description, and upload an image. After publishing, your post will be visible to all users on the platform.',
  },
  {
    question: 'Do I need to register to comment on posts?',
    answer:
      "Yes, you need to be registered and logged in to comment on posts. Registration is free and quick. Once registered, you can comment on any post, reply to other users' comments, and engage in discussions with the community.",
  },
];

const openMail = (subject) => {
  window.open(
    `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(TEMPLATE)}`,
    '_blank'
  );
};

const openWhatsApp = () => {
  window.open(`https://wa.me/${PHONE_WHATSAPP}?text=${encodeURIComponent(TEMPLATE)}`, '_blank', 'noopener');
};

const openDirections = () => {
  window.open(
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(OFFICE_ADDRESS)}`,
    '_blank',
    'noopener'
  );
};

const Contacts = () => {
  const [messageForm, setMessageForm] = useState(EMPTY_FORM);
  const [isSending, setIsSending] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const formRef = useRef(null);

  const updateField = (field) => (event) => setMessageForm((prev) => ({ ...prev, [field]: event.target.value }));

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSending(true);
    try {
      const response = await fetch(`${API_URL}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(messageForm),
      });

      if (response.ok) {
        toast.success('Message sent! We will get back to you soon.');
        setMessageForm(EMPTY_FORM);
      } else {
        const data = await response.json().catch(() => ({}));
        toast.error(data.errors?.[0]?.msg || data.message || 'Could not send the message');
      }
    } catch {
      toast.error('Network error. Please try again later.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className='contacts'>
      <Seo title="Contact Us" description="Get in touch with the FutureTech Blog team: e-mail, WhatsApp, office address and FAQ." />
      <div ref={formRef} className="upper-blocks">
        <div className="contacts-block-row-1">
          <p>General Inquiries</p>
          <div className="contact-cta-btns">
            <Button onClick={() => openMail('Inquiries about AI Blog')} btnName={CONTACT_EMAIL} btnIcon={exploreIcon} />
            <Button onClick={openWhatsApp} btnName={PHONE_DISPLAY} btnIcon={exploreIcon} />
          </div>
        </div>
        <div className="contacts-block-row-1">
          <p>Technical Support</p>
          <div className="contact-cta-btns">
            <Button onClick={() => openMail('Questions about AI Blog')} btnName={CONTACT_EMAIL} btnIcon={exploreIcon} />
            <Button onClick={openWhatsApp} btnName={PHONE_DISPLAY} btnIcon={exploreIcon} />
          </div>
        </div>
        <div className="contacts-block-row-1">
          <p>Our Office</p>
          <div className="contact-cta-btns">
            <address style={{ fontStyle: 'normal' }}>Address: {OFFICE_ADDRESS}</address>
            <Button onClick={openDirections} btnName="Get Directions" btnIcon={exploreIcon} />
          </div>
        </div>
        <div className="contacts-block-row-1">
          <p>Connect with Us</p>
          <SocialLinks />
        </div>
      </div>

      <div className="lower-blocks">
        <div className="contacts-block-column-1">
          <img className="contacts-icon" src={getInTouchIcon} alt="" />
          <h1>Get in Touch with Us</h1>
        </div>
        <div className="contacts-block-column-2">
          <form className="send-message-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <TextField
                className="field"
                name="firstName"
                value={messageForm.firstName}
                onChange={updateField('firstName')}
                label="First Name"
                autoComplete="given-name"
                inputProps={{ maxLength: 100 }}
                required
                fullWidth
              />
              <TextField
                className="field"
                name="lastName"
                label="Last Name"
                value={messageForm.lastName}
                onChange={updateField('lastName')}
                autoComplete="family-name"
                inputProps={{ maxLength: 100 }}
                required
                fullWidth
              />
            </div>

            <div className="form-row">
              <TextField
                className="field"
                name="email"
                label="Email"
                type="email"
                value={messageForm.email}
                onChange={updateField('email')}
                autoComplete="email"
                required
                fullWidth
              />
              <PhoneInput
                international
                countryCallingCodeEditable={false}
                defaultCountry="TR"
                value={messageForm.phoneNumber}
                onChange={(value) => setMessageForm((prev) => ({ ...prev, phoneNumber: value || '' }))}
                placeholder="Phone Number"
                aria-label="Phone number (optional)"
                className="field"
              />
            </div>

            <div className="form-row full-width">
              <label htmlFor="contact-message" className="visually-hidden">Your message</label>
              <textarea
                id="contact-message"
                className="message-box field"
                placeholder="Your Message"
                value={messageForm.message}
                onChange={updateField('message')}
                rows={5}
                maxLength={5000}
                required
              />
            </div>

            <div className="form-row button-row">
              <button type="submit" className="action-btn" disabled={isSending}>
                {isSending ? 'Sending…' : 'Send Message'}
              </button>
            </div>
          </form>
        </div>

        <div className="contacts-block-column-1">
          <img className="contacts-icon" src={faqIcon} alt="" />
          <div className="faq-text">
            <h2>Frequently Asked Questions</h2>
            <p>If the question is not available on our FAQ section, Feel free to contact us personally, we will resolve your respective doubts. </p>
          </div>
          <Button onClick={scrollToForm} btnName="Ask Question" btnIcon={exploreIcon} />
        </div>
        <div className="contacts-block-column-2">
          {FAQ.map(({ question, answer }, index) => {
            const panel = `panel${index + 1}`;
            const isOpen = expanded === panel;
            return (
              <Accordion
                key={panel}
                expanded={isOpen}
                onChange={() => setExpanded(isOpen ? null : panel)}
                sx={{
                  backgroundColor: 'var(--dark-10)',
                  border: '1px solid var(--dark-15)',
                  borderRadius: '12px',
                  marginBottom: '1rem',
                }}
              >
                <AccordionSummary
                  expandIcon={
                    isOpen ? (
                      <RemoveIcon sx={{ color: 'var(--avatar-icon-color)' }} />
                    ) : (
                      <AddIcon sx={{ color: 'var(--accent-text)' }} />
                    )
                  }
                  aria-controls={`${panel}-content`}
                  id={`${panel}-header`}
                  sx={{
                    padding: '0',
                    margin: isOpen ? '0.625rem 2.125rem 0 2.125rem' : '1.375rem 2.125rem 1.375rem 2.125rem',
                    borderBottom: isOpen ? '1px solid var(--dark-15)' : 'none',
                  }}
                >
                  <Typography
                    component="h3"
                    sx={{ fontFamily: 'Inter', fontWeight: '500', fontSize: '1.25rem', color: 'var(--text-color)' }}
                  >
                    {question}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails
                  id={`${panel}-content`}
                  sx={{
                    padding: '1.5rem 2.125rem 2.125rem 2.125rem',
                    fontFamily: 'Inter',
                    fontWeight: '400',
                    fontSize: '1.125rem',
                    color: 'var(--grey-50)',
                  }}
                >
                  {answer}
                </AccordionDetails>
              </Accordion>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Contacts;
