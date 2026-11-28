import { BaziService } from './src/app/modules/bazi/bazi.service';
import fs from 'fs';

async function generateTestCases() {
  const cases = [
    {
      id: "001",
      birthDate: "1979-12-18",
      birthTime: "12:00",
      gender: "female",
      timezone: "Asia/Taipei",
      language: "en"
    },
    {
      id: "002",
      birthDate: "2008-11-24",
      birthTime: "03:30",
      gender: "male",
      timezone: "America/Los_Angeles",
      language: "en"
    },
    {
      id: "003",
      birthDate: "2009-12-01",
      birthTime: "09:50",
      gender: "male",
      timezone: "America/Los_Angeles",
      language: "en"
    },
    {
      id: "004",
      birthDate: "2011-05-20",
      birthTime: "08:03",
      gender: "female",
      timezone: "America/Los_Angeles",
      language: "en"
    },
    {
      id: "005",
      birthDate: "1960-02-26",
      birthTime: "00:00",
      gender: "male",
      timezone: "Asia/Manila",
      language: "en"
    }
  ];

  const results: Record<string, any> = {};
  for (const c of cases) {
    try {
      const result = await BaziService.calculateBazi(c as any);
      results[`Case ${c.id}`] = result;
    } catch (e: any) {
      results[`Case ${c.id}`] = { error: e.message };
    }
  }

  fs.writeFileSync('test_cases_output.json', JSON.stringify(results, null, 2), 'utf-8');
  console.log("Successfully updated test_cases_output.json");
}

generateTestCases();
