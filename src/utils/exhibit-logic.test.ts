import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getTabLetter,
  getBatesNumber,
  calculateTotalPages,
  calculateBatchTotalPages,
  generateBatesCitation,
  generateMarkdownSchedule,
  generateCsvExport,
  filterExhibits,
  JURISDICTIONS,
} from './exhibit-logic';
import { ExhibitItem, JuratSettings } from '../types/exhibit';

test('getTabLetter maps sequential indices to single and double letters', () => {
  assert.equal(getTabLetter(0), 'A');
  assert.equal(getTabLetter(1), 'B');
  assert.equal(getTabLetter(25), 'Z');
  assert.equal(getTabLetter(26), 'AA');
  assert.equal(getTabLetter(27), 'AB');
  assert.equal(getTabLetter(51), 'AZ');
  assert.equal(getTabLetter(52), 'BA');
});

test('getBatesNumber zero-pads sequential document numbers', () => {
  assert.equal(getBatesNumber('SCHULZ-NBCA', 0), 'SCHULZ-NBCA-001');
  assert.equal(getBatesNumber('SCHULZ-NBCA', 9), 'SCHULZ-NBCA-010');
  assert.equal(getBatesNumber('SCHULZ-NBCA', 99), 'SCHULZ-NBCA-100');
  assert.equal(getBatesNumber('WSN-SCHULZ', 4, 4), 'WSN-SCHULZ-0005');
});

test('calculateTotalPages accounts for Cover page, Table of Contents, and Exhibits', () => {
  assert.equal(calculateTotalPages(0), 2);
  assert.equal(calculateTotalPages(7), 9);
  assert.equal(calculateTotalPages(20), 22);
});

test('generateBatesCitation returns standard legal citation string', () => {
  const citation = generateBatesCitation('B', 'SCHULZ-NBCA-002', 'Kelly Chase Privacy Letter');
  assert.equal(citation, '[Exhibit "B", Tab B, BATES: SCHULZ-NBCA-002 — "Kelly Chase Privacy Letter"]');
});

test('generateMarkdownSchedule includes header metadata and markdown table rows', () => {
  const jurisdiction = JURISDICTIONS.NBCA;
  const settings: JuratSettings = {
    deponentName: 'CRAIG ALEXANDER PAUL SCHULZ',
    deponentAddress: '74 Stock Farm Road, Quispamsis, NB E2G 2A4',
    commissionerTitle: 'A Commissioner of Oaths / Notary Public',
    swearingDay: '30',
    swearingMonth: 'October',
    swearingYear: '2026',
    appealFileNo: '110-26-CA',
    courtFileNo: 'FDSJ-739-2024',
    governingRule: 'Rule 39.01(5)',
    practiceDirection: 'Practice Direction AA-16',
    includeSha256InStamp: true,
  };
  const mockExhibits: ExhibitItem[] = [
    {
      id: '1',
      title: 'Department of Social Development Closure Letter',
      date: '2026-08-24',
      desc: 'Zero protection findings.',
      file: 'sd_closure.pdf',
      rel: 'Refutes violence assertions.',
      sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    },
  ];

  const md = generateMarkdownSchedule(jurisdiction, settings, mockExhibits);
  assert.match(md, /# MASTER SCHEDULE OF EXHIBITS — NBCA/);
  assert.match(md, /SCHULZ-NBCA-001/);
  assert.match(md, /Tab A/);
  assert.match(md, /Department of Social Development Closure Letter/);
});

test('generateCsvExport produces properly escaped CSV rows', () => {
  const mockExhibits: ExhibitItem[] = [
    {
      id: '1',
      title: 'Letter with, commas and "quotes"',
      date: '2026-08-24',
      desc: 'Summary description',
      file: 'document.pdf',
      rel: 'Core relevance test',
    },
  ];

  const csv = generateCsvExport('SCHULZ-NBCA', mockExhibits);
  assert.match(csv, /"Tab","BatesNumber","Title"/);
  assert.match(csv, /"Letter with, commas and ""quotes"""/);
});

test('calculateBatchTotalPages calculates correct page count based on inclusions', () => {
  assert.equal(calculateBatchTotalPages(3, true, true), 5);
  assert.equal(calculateBatchTotalPages(3, false, false), 3);
  assert.equal(calculateBatchTotalPages(1, true, false), 2);
  assert.equal(calculateBatchTotalPages(0, false, false), 1);
});

test('filterExhibits matches title, desc, file, and category', () => {
  const mockExhibits: ExhibitItem[] = [
    {
      id: '1',
      title: 'Horizon Privacy Letter',
      date: '2026-09-09',
      desc: 'Kelly Chase letter',
      file: 'MADBD4.PDF',
      rel: 'Refusal reason',
      category: 'Administrative',
    },
    {
      id: '2',
      title: 'Cervical Spine MRI Report',
      date: '2026-01-30',
      desc: 'Saint John Regional Hospital MRI',
      file: 'MRI.pdf',
      rel: 'Objective injury proof',
      category: 'Medical',
    },
  ];

  const filteredQuery = filterExhibits(mockExhibits, 'spine');
  assert.equal(filteredQuery.length, 1);
  assert.equal(filteredQuery[0].title, 'Cervical Spine MRI Report');

  const filteredCat = filterExhibits(mockExhibits, '', 'Administrative');
  assert.equal(filteredCat.length, 1);
  assert.equal(filteredCat[0].title, 'Horizon Privacy Letter');
});
