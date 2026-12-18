export default function FloatingDoodles() {
  return (
    <div className="doodles-layer" aria-hidden="true">
      <svg className="doodle d1" viewBox="0 0 48 48" fill="none">
        <path d="M24 6C28 14 34 18 42 20C34 24 28 30 24 42C20 30 14 24 6 20C14 18 20 14 24 6Z" fill="#F7C8D8" />
      </svg>
      <svg className="doodle d2" viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r="7" fill="#FFD9C7" />
        <circle cx="24" cy="11" r="6" fill="#DCD0F5" />
        <circle cx="24" cy="37" r="6" fill="#DCD0F5" />
        <circle cx="11" cy="24" r="6" fill="#F7C8D8" />
        <circle cx="37" cy="24" r="6" fill="#F7C8D8" />
      </svg>
      <svg className="doodle d3" viewBox="0 0 48 48" fill="none">
        <path d="M12 36C12 20 22 10 38 10C38 26 28 36 12 36Z" fill="#C5D6BF" />
      </svg>
      <svg className="doodle d4" viewBox="0 0 48 48" fill="none">
        <path d="M24 40C24 40 8 29 8 18C8 12.5 12.5 8 18 8C21.2 8 24 9.8 24 12.5C24 9.8 26.8 8 30 8C35.5 8 40 12.5 40 18C40 29 24 40 24 40Z" fill="#F7C8D8" />
      </svg>
      <svg className="doodle d5" viewBox="0 0 48 48" fill="none">
        <rect x="16" y="16" width="16" height="24" rx="5" fill="#DCD0F5" />
        <rect x="20" y="9" width="8" height="7" rx="2" fill="#D9A6A1" />
      </svg>
    </div>
  );
}
