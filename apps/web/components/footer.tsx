import Link from "next/link";
import { ArrowUpRight, Github } from "lucide-react";
import { meta } from "@workspace/constants/meta";
import Logo from "@workspace/ui/components/logo";
import { FeatherIllustration } from "./feather-illustration";
import styles from "./footer.module.css";

const navigation = [
  {
    title: "Product",
    links: [
      { label: "Penna overview", href: "/" },
      { label: "Pricing", href: "/#pricing" },
    ],
  },
  {
    title: "Documentation",
    links: [{ label: "Documentation", href: "/docs" }],
  },

  {
    title: "Company",
    links: [
      { label: "About Penna", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Refunds", href: "/refund" },
    ],
  },
];

function FooterLink({ label, href }: { label: string; href: string }) {
  const className = styles.footerLink;
  return href.startsWith("http") ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {label}
    </a>
  ) : (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
}

export const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.inner}>
      <div className={styles.lead}>
        <div className={styles.featherStage}>
          <FeatherIllustration />
        </div>

        <div className={styles.intro}>
          <h2 className={styles.statement}>
            Good ideas deserve a life beyond the page.
          </h2>
          <p className={styles.description}>
            Penna is a publishing platform for creators, publishers, and
            developers. Write with care, manage every subscriber, and publish
            through a workflow that fits how you build.
          </p>
          <div className={styles.actions}>
            <Link href="/login" className={styles.primaryLink}>
              Start publishing with Penna
              <ArrowUpRight className={styles.arrow} aria-hidden="true" />
            </Link>
            <Link href="/#pricing" className={styles.textLink}>
              Explore plans
            </Link>
          </div>
        </div>
      </div>

      <nav className={styles.navigation} aria-label="Footer navigation">
        {navigation.map((group) => (
          <div className={styles.navGroup} key={group.title}>
            <h3 className={styles.navHeading}>{group.title}</h3>
            {group.links.map((link) => (
              <FooterLink key={link.label} {...link} />
            ))}
          </div>
        ))}
        <div className={styles.navGroup}>
          <h3 className={styles.navHeading}>Elsewhere</h3>
          <div className={styles.socialList}>
            <a
              href={meta.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
            >
              <Github aria-hidden="true" size={16} />
              <span>GitHub</span>
            </a>
            <a
              href={meta.socials.x}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="currentColor"
              >
                <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.2l7.3-8.4L2.8 2h6.5l4.4 5.9L18.9 2Zm-1.1 18h1.7L8.3 3.9H6.5L17.8 20Z" />
              </svg>
              <span>X</span>
            </a>
          </div>
        </div>
      </nav>

      <div className={styles.bottom}>
        <Link href="/" aria-label="Penna home" className={styles.brand}>
          <Logo />
        </Link>
        <p>
          © {new Date().getFullYear()} Penna. Made for independent publishing.
        </p>
      </div>
    </div>
  </footer>
);
