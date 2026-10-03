"use client";

import { useMemo } from "react";

// Country dial code → flag emoji + label
// Sorted longest-code-first so matching is greedy (e.g. +234 beats +2)
const COUNTRIES: { dialCode: string; flag: string; name: string }[] = [
  { dialCode: "+1", flag: "🇺🇸", name: "US/CA" },
  { dialCode: "+7", flag: "🇷🇺", name: "Russia" },
  { dialCode: "+20", flag: "🇪🇬", name: "Egypt" },
  { dialCode: "+27", flag: "🇿🇦", name: "South Africa" },
  { dialCode: "+30", flag: "🇬🇷", name: "Greece" },
  { dialCode: "+31", flag: "🇳🇱", name: "Netherlands" },
  { dialCode: "+32", flag: "🇧🇪", name: "Belgium" },
  { dialCode: "+33", flag: "🇫🇷", name: "France" },
  { dialCode: "+34", flag: "🇪🇸", name: "Spain" },
  { dialCode: "+36", flag: "🇭🇺", name: "Hungary" },
  { dialCode: "+39", flag: "🇮🇹", name: "Italy" },
  { dialCode: "+40", flag: "🇷🇴", name: "Romania" },
  { dialCode: "+41", flag: "🇨🇭", name: "Switzerland" },
  { dialCode: "+43", flag: "🇦🇹", name: "Austria" },
  { dialCode: "+44", flag: "🇬🇧", name: "UK" },
  { dialCode: "+45", flag: "🇩🇰", name: "Denmark" },
  { dialCode: "+46", flag: "🇸🇪", name: "Sweden" },
  { dialCode: "+47", flag: "🇳🇴", name: "Norway" },
  { dialCode: "+48", flag: "🇵🇱", name: "Poland" },
  { dialCode: "+49", flag: "🇩🇪", name: "Germany" },
  { dialCode: "+51", flag: "🇵🇪", name: "Peru" },
  { dialCode: "+52", flag: "🇲🇽", name: "Mexico" },
  { dialCode: "+54", flag: "🇦🇷", name: "Argentina" },
  { dialCode: "+55", flag: "🇧🇷", name: "Brazil" },
  { dialCode: "+56", flag: "🇨🇱", name: "Chile" },
  { dialCode: "+57", flag: "🇨🇴", name: "Colombia" },
  { dialCode: "+60", flag: "🇲🇾", name: "Malaysia" },
  { dialCode: "+61", flag: "🇦🇺", name: "Australia" },
  { dialCode: "+62", flag: "🇮🇩", name: "Indonesia" },
  { dialCode: "+63", flag: "🇵🇭", name: "Philippines" },
  { dialCode: "+64", flag: "🇳🇿", name: "New Zealand" },
  { dialCode: "+65", flag: "🇸🇬", name: "Singapore" },
  { dialCode: "+66", flag: "🇹🇭", name: "Thailand" },
  { dialCode: "+81", flag: "🇯🇵", name: "Japan" },
  { dialCode: "+82", flag: "🇰🇷", name: "South Korea" },
  { dialCode: "+86", flag: "🇨🇳", name: "China" },
  { dialCode: "+90", flag: "🇹🇷", name: "Turkey" },
  { dialCode: "+91", flag: "🇮🇳", name: "India" },
  { dialCode: "+92", flag: "🇵🇰", name: "Pakistan" },
  { dialCode: "+93", flag: "🇦🇫", name: "Afghanistan" },
  { dialCode: "+94", flag: "🇱🇰", name: "Sri Lanka" },
  { dialCode: "+98", flag: "🇮🇷", name: "Iran" },
  { dialCode: "+212", flag: "🇲🇦", name: "Morocco" },
  { dialCode: "+213", flag: "🇩🇿", name: "Algeria" },
  { dialCode: "+216", flag: "🇹🇳", name: "Tunisia" },
  { dialCode: "+218", flag: "🇱🇾", name: "Libya" },
  { dialCode: "+220", flag: "🇬🇲", name: "Gambia" },
  { dialCode: "+221", flag: "🇸🇳", name: "Senegal" },
  { dialCode: "+223", flag: "🇲🇱", name: "Mali" },
  { dialCode: "+224", flag: "🇬🇳", name: "Guinea" },
  { dialCode: "+225", flag: "🇨🇮", name: "Côte d'Ivoire" },
  { dialCode: "+227", flag: "🇳🇪", name: "Niger" },
  { dialCode: "+228", flag: "🇹🇬", name: "Togo" },
  { dialCode: "+229", flag: "🇧🇯", name: "Benin" },
  { dialCode: "+230", flag: "🇲🇺", name: "Mauritius" },
  { dialCode: "+231", flag: "🇱🇷", name: "Liberia" },
  { dialCode: "+232", flag: "🇸🇱", name: "Sierra Leone" },
  { dialCode: "+233", flag: "🇬🇭", name: "Ghana" },
  { dialCode: "+234", flag: "🇳🇬", name: "Nigeria" },
  { dialCode: "+235", flag: "🇹🇩", name: "Chad" },
  { dialCode: "+236", flag: "🇨🇫", name: "Central African Republic" },
  { dialCode: "+237", flag: "🇨🇲", name: "Cameroon" },
  { dialCode: "+238", flag: "🇨🇻", name: "Cape Verde" },
  { dialCode: "+240", flag: "🇬🇶", name: "Equatorial Guinea" },
  { dialCode: "+241", flag: "🇬🇦", name: "Gabon" },
  { dialCode: "+242", flag: "🇨🇬", name: "Republic of Congo" },
  { dialCode: "+243", flag: "🇨🇩", name: "DR Congo" },
  { dialCode: "+244", flag: "🇦🇴", name: "Angola" },
  { dialCode: "+245", flag: "🇬🇼", name: "Guinea-Bissau" },
  { dialCode: "+248", flag: "🇸🇨", name: "Seychelles" },
  { dialCode: "+249", flag: "🇸🇩", name: "Sudan" },
  { dialCode: "+250", flag: "🇷🇼", name: "Rwanda" },
  { dialCode: "+251", flag: "🇪🇹", name: "Ethiopia" },
  { dialCode: "+252", flag: "🇸🇴", name: "Somalia" },
  { dialCode: "+253", flag: "🇩🇯", name: "Djibouti" },
  { dialCode: "+254", flag: "🇰🇪", name: "Kenya" },
  { dialCode: "+255", flag: "🇹🇿", name: "Tanzania" },
  { dialCode: "+256", flag: "🇺🇬", name: "Uganda" },
  { dialCode: "+257", flag: "🇧🇮", name: "Burundi" },
  { dialCode: "+258", flag: "🇲🇿", name: "Mozambique" },
  { dialCode: "+260", flag: "🇿🇲", name: "Zambia" },
  { dialCode: "+261", flag: "🇲🇬", name: "Madagascar" },
  { dialCode: "+263", flag: "🇿🇼", name: "Zimbabwe" },
  { dialCode: "+264", flag: "🇳🇦", name: "Namibia" },
  { dialCode: "+265", flag: "🇲🇼", name: "Malawi" },
  { dialCode: "+266", flag: "🇱🇸", name: "Lesotho" },
  { dialCode: "+267", flag: "🇧🇼", name: "Botswana" },
  { dialCode: "+268", flag: "🇸🇿", name: "Eswatini" },
  { dialCode: "+269", flag: "🇰🇲", name: "Comoros" },
  { dialCode: "+290", flag: "🇸🇭", name: "Saint Helena" },
  { dialCode: "+291", flag: "🇪🇷", name: "Eritrea" },
  { dialCode: "+297", flag: "🇦🇼", name: "Aruba" },
  { dialCode: "+298", flag: "🇫🇴", name: "Faroe Islands" },
  { dialCode: "+299", flag: "🇬🇱", name: "Greenland" },
  { dialCode: "+350", flag: "🇬🇮", name: "Gibraltar" },
  { dialCode: "+351", flag: "🇵🇹", name: "Portugal" },
  { dialCode: "+352", flag: "🇱🇺", name: "Luxembourg" },
  { dialCode: "+353", flag: "🇮🇪", name: "Ireland" },
  { dialCode: "+354", flag: "🇮🇸", name: "Iceland" },
  { dialCode: "+355", flag: "🇦🇱", name: "Albania" },
  { dialCode: "+356", flag: "🇲🇹", name: "Malta" },
  { dialCode: "+357", flag: "🇨🇾", name: "Cyprus" },
  { dialCode: "+358", flag: "🇫🇮", name: "Finland" },
  { dialCode: "+359", flag: "🇧🇬", name: "Bulgaria" },
  { dialCode: "+370", flag: "🇱🇹", name: "Lithuania" },
  { dialCode: "+371", flag: "🇱🇻", name: "Latvia" },
  { dialCode: "+372", flag: "🇪🇪", name: "Estonia" },
  { dialCode: "+380", flag: "🇺🇦", name: "Ukraine" },
  { dialCode: "+381", flag: "🇷🇸", name: "Serbia" },
  { dialCode: "+385", flag: "🇭🇷", name: "Croatia" },
  { dialCode: "+386", flag: "🇸🇮", name: "Slovenia" },
  { dialCode: "+387", flag: "🇧🇦", name: "Bosnia" },
  { dialCode: "+389", flag: "🇲🇰", name: "North Macedonia" },
  { dialCode: "+420", flag: "🇨🇿", name: "Czech Republic" },
  { dialCode: "+421", flag: "🇸🇰", name: "Slovakia" },
  { dialCode: "+880", flag: "🇧🇩", name: "Bangladesh" },
  { dialCode: "+886", flag: "🇹🇼", name: "Taiwan" },
  { dialCode: "+960", flag: "🇲🇻", name: "Maldives" },
  { dialCode: "+961", flag: "🇱🇧", name: "Lebanon" },
  { dialCode: "+962", flag: "🇯🇴", name: "Jordan" },
  { dialCode: "+963", flag: "🇸🇾", name: "Syria" },
  { dialCode: "+964", flag: "🇮🇶", name: "Iraq" },
  { dialCode: "+965", flag: "🇰🇼", name: "Kuwait" },
  { dialCode: "+966", flag: "🇸🇦", name: "Saudi Arabia" },
  { dialCode: "+967", flag: "🇾🇪", name: "Yemen" },
  { dialCode: "+968", flag: "🇴🇲", name: "Oman" },
  { dialCode: "+970", flag: "🇵🇸", name: "Palestine" },
  { dialCode: "+971", flag: "🇦🇪", name: "UAE" },
  { dialCode: "+972", flag: "🇮🇱", name: "Israel" },
  { dialCode: "+973", flag: "🇧🇭", name: "Bahrain" },
  { dialCode: "+974", flag: "🇶🇦", name: "Qatar" },
  { dialCode: "+975", flag: "🇧🇹", name: "Bhutan" },
  { dialCode: "+976", flag: "🇲🇳", name: "Mongolia" },
  { dialCode: "+977", flag: "🇳🇵", name: "Nepal" },
].sort((a, b) => b.dialCode.length - a.dialCode.length); // longest first

const DEFAULT_FLAG = "🌐";

function detectCountry(value: string) {
  if (!value.startsWith("+")) return null;
  return COUNTRIES.find((c) => value.startsWith(c.dialCode)) ?? null;
}

interface PhoneInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  className?: string;
  containerClassName?: string;
  id?: string;
}

const PhoneInput = ({
  value,
  onChange,
  placeholder = "+234 90 0000 000",
  className = "",
  containerClassName = "mb-4",
  id = "phone-number",
}: PhoneInputProps) => {
  const country = useMemo(() => detectCountry(value), [value]);
  const flag = country?.flag ?? DEFAULT_FLAG;

  return (
    <div className={containerClassName}>
      <label htmlFor={id} className="mb-2 block text-base font-medium leading-relaxed text-text-body">
        Phone Number
      </label>
      <div className="relative">
        {/* Flag + chevron */}
        <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none select-none">
          <span className="text-[15px] leading-none" aria-label={country?.name ?? "flag"}>
            {flag}
          </span>
          <svg
            width="10"
            height="6"
            viewBox="0 0 10 6"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M1 1L5 5L9 1"
              stroke="var(--color-text-body)"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <input
          id={id}
          type="tel"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`min-h-14 w-full rounded-md border border-border bg-surface py-3 pl-14 pr-4 text-base text-text-body outline-none transition-all placeholder:text-muted focus:border-primary focus:ring-1 focus:ring-primary ${className}`}
        />
      </div>
    </div>
  );
};

export default PhoneInput;
