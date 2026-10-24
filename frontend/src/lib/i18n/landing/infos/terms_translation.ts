export type TermsTranslations = {
  label: string;
  title: string;
  subtitle: string;

  sections: {
    scope: string;
    scopeText: string;

    licensing: string;
    licensingText: string;
    licenseNote: string;

    api: string;
    apiText: string;

    data: string;
    dataText: string;

    liability: string;
    liabilityText: string;

    research: string;
    researchText: string;
    attribution: string;
    attributionText: string;

    contact: string;
    contactText: string;
  };
};

export const termsTranslations: Record<string, TermsTranslations> = {
  en: {
    label: "Terms of Service",
    title: "Terms & Licensing",
    subtitle:
      "These terms govern the use of AlpsDataFarm infrastructure, APIs, geospatial systems and related software components.",

    sections: {
      scope: "Scope",
      scopeText:
        "AlpsDataFarm provides infrastructure, APIs, geospatial systems and data workflows for agricultural and environmental applications.",

      licensing: "Open Source Licensing",
      licensingText:
        "Selected software components may be released under the Apache License 2.0.",
      licenseNote:
        "Software is provided 'as is', without warranty of any kind.",

      api: "API Usage",
      apiText:
        "APIs must be used within documented limits. Abuse or unauthorized access is prohibited.",

      data: "Data Responsibility",
      dataText:
        "Users are responsible for legality, ownership and integrity of their data.",

      liability: "Limitation of Liability",
      liabilityText:
        "No guarantee of availability, completeness or suitability for decisions is provided.",

      research: "Research & Attribution",
      researchText:
        "Use in research or publications is appreciated with attribution.",
      attribution:
        "Attribution",
      attributionText:
        "We appreciate referencing AlpsDataFarm in scientific work or publications.",

      contact: "Contact",
      contactText: "For legal or licensing inquiries:",
    },
  },

  de: {
    label: "Nutzungsbedingungen",
    title: "Bedingungen & Lizenzierung",
    subtitle:
      "Diese Bedingungen regeln die Nutzung der AlpsDataFarm Infrastruktur, APIs und Softwarekomponenten.",

    sections: {
      scope: "Geltungsbereich",
      scopeText:
        "AlpsDataFarm stellt Infrastruktur, APIs, Geodaten-Systeme und Datenworkflows bereit.",

      licensing: "Open-Source Lizenzierung",
      licensingText:
        "Teile der Software können unter der Apache License 2.0 veröffentlicht sein.",
      licenseNote:
        "Software wird ohne Gewährleistung bereitgestellt.",

      api: "API Nutzung",
      apiText:
        "APIs dürfen nur im Rahmen der dokumentierten Nutzung verwendet werden.",

      data: "Datenverantwortung",
      dataText:
        "Nutzer sind für ihre Daten selbst verantwortlich.",

      liability: "Haftungsbeschränkung",
      liabilityText:
        "Keine Garantie für Verfügbarkeit oder Eignung der Systeme.",

      research: "Forschung & Nennung",
      researchText:
        "Nutzung in Forschung wird mit Quellenangabe begrüßt.",
      attribution: "Nennung",
      attributionText:
        "Wir freuen uns über eine Erwähnung in Publikationen.",

      contact: "Kontakt",
      contactText: "Für rechtliche Anfragen:",
    },
  },
};