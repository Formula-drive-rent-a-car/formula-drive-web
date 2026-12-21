"use client";

import { useMemo, useState } from "react";
import { idpExemptLicenceRegions } from "@/data/site";

export function AcceptedLicences() {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();

  const groups = useMemo(() => {
    if (!needle) return idpExemptLicenceRegions.map((group) => ({ ...group, countries: [...group.countries] }));
    return idpExemptLicenceRegions
      .map((group) => ({
        region: group.region,
        countries: group.countries.filter((country) => country.toLowerCase().includes(needle)),
      }))
      .filter((group) => group.countries.length > 0);
  }, [needle]);

  const total = idpExemptLicenceRegions.reduce((n, group) => n + group.countries.length, 0);
  const shown = groups.reduce((n, group) => n + group.countries.length, 0);

  return (
    <div>
      <label className="block max-w-md">
        <span className="t-small text-muted">Search countries</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. United Kingdom"
          autoComplete="off"
          className="mt-2 min-h-[52px] w-full border border-line bg-white px-3"
        />
      </label>
      <p aria-live="polite" className="t-small mt-3 text-muted">
        {needle ? `Showing ${shown} of ${total} countries` : `${total} UAE/RTA-approved countries`}
      </p>

      {groups.length === 0 ? (
        <p className="mt-10 max-w-[56ch]">No approved country matches that search. Visitors from other countries need an International Driving Permit alongside their home licence.</p>
      ) : (
        <ul className="mt-10 grid gap-6 md:grid-cols-2">
          {groups.map((group) => (
            <li key={group.region} className="bg-grey-2 p-6 lg:p-8">
              <h3 className="t-h3">{group.region}</h3>
              <ul className="mt-4 columns-1 gap-x-8 sm:columns-2">
                {group.countries.map((country) => (
                  <li key={country} className="break-inside-avoid py-1">
                    {country}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
