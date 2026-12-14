import React from "react";
import { Link } from "react-router-dom";
import { FaFacebook, FaLinkedin } from "react-icons/fa";
import { FaXTwitter, FaInstagram } from "react-icons/fa6";
import { FiMail, FiPhone } from "react-icons/fi";

const links = [
  { to: "/terms-and-conditions", label: "Terms & Conditions" },
  { to: "/privacy-policy", label: "Privacy Policy" },
  { to: "/sign-up", label: "Become an Affiliate", state: { role: "influencer" } },
];

const socials = [
  { href: "http://www.facebook.com", label: "Facebook", Icon: FaFacebook },
  { href: "http://www.twitter.com", label: "X", Icon: FaXTwitter },
  { href: "http://www.instagram.com", label: "Instagram", Icon: FaInstagram },
  { href: "http://www.linkedin.com", label: "LinkedIn", Icon: FaLinkedin },
];

const Footer = () => {
  return (
    <footer className="mt-20 w-full bg-gradient-to-br from-brand-night via-brand-deep to-[#0066CB] text-white">
      <div className="shell grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <img
            src="/logo-white.png"
            alt="Markettoll"
            className="h-[87px] w-[112px] object-contain"
          />
          <p className="mt-3 text-lg font-medium text-white/85">
            Always best price with quality
          </p>
        </div>

        <ul className="flex flex-col items-start gap-3">
          {links.map((link) => (
            <li key={link.to}>
              <Link
                to={link.to}
                state={link.state}
                className="text-sm font-medium text-white/80 transition hover:text-white hover:underline"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex flex-col items-start gap-3">
          <a
            href="mailto:info@markettoll.com"
            className="flex items-center gap-3 font-medium hover:underline"
          >
            <FiMail className="text-lg" /> info@markettoll.com
          </a>
          <a
            href="tel:8337702446"
            className="flex items-center gap-3 font-medium hover:underline"
          >
            <FiPhone className="text-lg" /> 833-770-2446
          </a>
          <div className="mt-3 flex items-center gap-3">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 text-lg transition hover:bg-white hover:text-brand-deep"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="shell py-5 text-sm text-white/70">
          Copyright &#169; 2026 All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
