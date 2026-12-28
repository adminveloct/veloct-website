import { describe, expect, it } from "vitest";

import {
  formatCertification,
  getTeamData,
  parseCertifications,
  parseCsv,
  parseTeamCsv,
  replaceAmpersand,
  toSlug,
} from "./team";

describe("parseCsv", () => {
  it("handles basic fields and quoted fields with commas", () => {
    const csv = 'Name,Role,"Skills, Tools"\nJohn,Engineer,"React, Node"';
    const rows = parseCsv(csv);
    expect(rows).toEqual([
      ["Name", "Role", "Skills, Tools"],
      ["John", "Engineer", "React, Node"],
    ]);
  });

  it("handles escaped quotes and windows line endings", () => {
    const csv = 'Name,Bio\r\nJane,"Says ""Hello"", World!"\r\n';
    const rows = parseCsv(csv);
    expect(rows).toEqual([
      ["Name", "Bio"],
      ["Jane", 'Says "Hello", World!'],
    ]);
  });
});

describe("toSlug", () => {
  it("converts names to clean slugs", () => {
    expect(toSlug("Ivan Sudirman")).toBe("ivan-sudirman");
    expect(toSlug("  Asyifa Nurul Shafira  ")).toBe("asyifa-nurul-shafira");
  });
});

describe("replaceAmpersand", () => {
  it("replaces & with dan for Indonesian and and for English", () => {
    expect(replaceAmpersand("Konsultan Data & AI", "id")).toBe(
      "Konsultan Data dan AI",
    );
    expect(replaceAmpersand("AI & Data Consultant", "en")).toBe(
      "AI and Data Consultant",
    );
  });
});

describe("parseCertifications", () => {
  it("parses and generalizes single, multiple, and empty certifications", () => {
    expect(parseCertifications("", "id")).toEqual([]);
    expect(parseCertifications("AWS Cloud Practitioner (2026)", "id")).toEqual([
      "Sertifikasi Cloud dari AWS",
    ]);
    expect(parseCertifications("AWS Cloud Practitioner (2026)", "en")).toEqual([
      "Cloud Certification from AWS",
    ]);
    expect(
      parseCertifications(
        "AWS Cloud Practitioner 2026. AWS AI Practitioner 2026",
        "id",
      ),
    ).toEqual(["Sertifikasi Cloud dari AWS", "Sertifikasi AI dari AWS"]);
    expect(formatCertification("AWS AI Practitioner (2026)", "en")).toBe(
      "AI Certification from AWS",
    );
    expect(
      parseCertifications(
        "AWS Cloud Practitioner 2026. AWS AI Practitioner 2026. AWS Certified CloudOps Engineer - Associate",
        "id",
      ),
    ).toEqual([
      "Sertifikasi Cloud dari AWS",
      "Sertifikasi AI dari AWS",
      "Sertifikasi CloudOps dari AWS",
    ]);
    expect(
      formatCertification(
        "AWS Certified CloudOps Engineer - Associate",
        "en",
      ),
    ).toBe("CloudOps Certification from AWS");
  });
});

describe("parseTeamCsv", () => {
  const sampleCsv = `Nama tampil,Jabatan (Bahasa Indonesia),Jabatan (Bahasa Inggris),Keahlian utama,Bio singkat (Bahasa Indonesia),Bio singkat (Bahasa Inggris),Sertifikasi,Profil LinkedIn,Izin tampil di website
Ivan Sudirman,Direktur Utama,CEO,Business and Gov Solution,Terus belajar dan berinovasi,,,https://www.linkedin.com/in/ivan-sudirman-a3a9794,"Ya, saya setuju"
Azka Nurun Ala,Direktur Teknik,Technical Director,Software Development,Bio ID,Bio EN,AWS Cloud Practitioner (2026),linkedin.com/in/azka,"Ya, saya setuju"
Rahasia,Hidden Role,Hidden Role,Secret,Bio secret,,,,,Tidak setuju`;

  it("filters out members without consent", () => {
    const { teamLead, teamMembers } = parseTeamCsv(sampleCsv, "id");
    expect(teamLead.name).toBe("Ivan Sudirman");
    expect(teamMembers).toHaveLength(1);
    expect(teamMembers[0].name).toBe("Azka Nurun Ala");
  });

  it("correctly localizes roles and bios for Indonesian locale", () => {
    const { teamLead, teamMembers } = parseTeamCsv(sampleCsv, "id");
    expect(teamLead.role).toBe("Direktur Utama");
    expect(teamLead.bio).toBe("Terus belajar dan berinovasi");
    expect(teamMembers[0].role).toBe("Direktur Teknik");
    expect(teamMembers[0].bio).toBe("Bio ID");
  });

  it("correctly localizes roles and bios for English locale with fallback", () => {
    const { teamLead, teamMembers } = parseTeamCsv(sampleCsv, "en");
    expect(teamLead.role).toBe("CEO");
    expect(teamLead.bio).toBe("Continuously learning and innovating.");
    expect(teamMembers[0].role).toBe("Technical Director");
    expect(teamMembers[0].bio).toBe("Bio EN");
  });
});

describe("getTeamData", () => {
  it("loads and returns team data from the project CSV with badges from role and generalized certifications", () => {
    const idData = getTeamData("id");
    expect(idData.teamLead.name).toBe("Ivan Sudirman");
    expect(idData.teamLead.role).toBe("Direktur Utama");
    expect(idData.teamLead.badge).toBe("Direktur Utama");
    expect(idData.teamMembers).toHaveLength(6);
    expect(idData.teamMembers[0].name).toBe("Azka Nurun Ala");
    expect(idData.teamMembers[0].certifications).toEqual([
      "Sertifikasi Cloud dari AWS",
    ]);

    const daffaId = idData.teamMembers.find((m) => m.id === "daffa");
    expect(daffaId?.badge).toBe("Konsultan Data dan AI");
    expect(daffaId?.certifications).toEqual(["Sertifikasi AI dari AWS"]);

    const enData = getTeamData("en");
    expect(enData.teamLead.role).toBe("CEO");
    expect(enData.teamLead.badge).toBe("CEO");
    expect(enData.teamMembers[0].role).toBe("Technical Director");
    expect(enData.teamMembers[0].badge).toBe("Technical Director");

    const daffaEn = enData.teamMembers.find((m) => m.id === "daffa");
    expect(daffaEn?.badge).toBe("AI and Data Consultant");
    expect(daffaEn?.certifications).toEqual(["AI Certification from AWS"]);
  });
});
