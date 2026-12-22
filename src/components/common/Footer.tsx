import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site";

const Footer = () => {
  return (
    <footer className="bg-[color:var(--color-bg-muted)]/85 w-full border-t border-[color:var(--color-border)]">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
        <p className="max-w-xl text-sm leading-6 text-[color:var(--color-text-secondary)] [word-break:keep-all]">
          {SITE_CONFIG.description}
        </p>

        <div className="flex flex-col gap-3 text-sm">
          <div className="flex flex-wrap gap-4 text-[color:var(--color-text-secondary)]">
            <Link href="/posts" className="accent-link">
              글
            </Link>
            <Link href="/projects" className="accent-link">
              프로젝트
            </Link>
            <Link href="/about" className="accent-link">
              소개
            </Link>
            <Link href="/rss" className="accent-link">
              RSS
            </Link>
            <Link href="/privacy" className="accent-link">
              개인정보처리방침
            </Link>
            <a
              href="https://github.com/seonghoho"
              target="_blank"
              rel="noopener noreferrer"
              className="accent-link"
            >
              GitHub
            </a>
            <a href="mailto:chltjdgh3@naver.com" className="accent-link">
              메일 문의
            </a>
          </div>
          <div className="text-[color:var(--color-text-muted)]">
            © {new Date().getFullYear()} Seonghoho. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
