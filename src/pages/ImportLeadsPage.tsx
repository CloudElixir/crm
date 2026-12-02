import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Upload,
  Download,
  FileSpreadsheet,
  FileCheck2,
  CheckCircle2,
  Users,
  RotateCcw,
  MapPin,
  AlertCircle,
} from 'lucide-react';
import { useQuotation } from '@/context/QuotationContext';
import { Lead, LeadTemperature } from '@/types/quotation';

export interface ParsedCsvLead {
  id: string;
  name: string;
  phone: string;
  email: string;
  receivedBy?: string;
  type?: string;
  travelDate?: string;
  birthDate?: string;
  rooms?: number;
  adults?: number;
  childWithBed?: number;
  childNoBed?: number;
  infants?: number;
  extraBeds?: number;
  childAges?: string;
  servicesRequired?: string[];
  destination?: string;
  isValid: boolean;
  error?: string;
}

type ImportStep = 1 | 2 | 3 | 4;

export const ImportLeadsPage: React.FC = () => {
  const navigate = useNavigate();
  const { addLead, masterDestinations } = useQuotation();

  // Wizard Step State
  const [currentStep, setCurrentStep] = useState<ImportStep>(1);

  // File & Parsing State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [parsedLeads, setParsedLeads] = useState<ParsedCsvLead[]>([]);
  const [skippedCount, setSkippedCount] = useState<number>(0);
  const [parseError, setParseError] = useState<string | null>(null);

  // Step 3: Assignment State
  const [assigneeMode, setAssigneeMode] = useState<'Venkay' | 'Harish' | 'round-robin'>('Venkay');

  // Step 4: Destination & Preferences State
  const [defaultDestination, setDefaultDestination] = useState<string>('Goa, India');
  const [defaultCity, setDefaultCity] = useState<string>('Bengaluru');
  const [defaultDuration, setDefaultDuration] = useState<string>('4 Nights / 5 Days');
  const [defaultStage, setDefaultStage] = useState<string>('New Lead');
  const [defaultTemperature, setDefaultTemperature] = useState<LeadTemperature>('Warm');
  const [isImporting, setIsImporting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Download Sample CSV template
  const handleDownloadSample = () => {
    const sampleCsv =
`Name,Phone,Email,Received By,Type,Travel Date,Birth Date,Rooms,Adults,Children With Bed,Children Without Bed,Infants,Extra Beds,Child Ages,Services Required
Rahul Sharma,9876543210,rahul.sharma@example.com,Website,Family,15-12-2025,12-05-1988,1,2,1,0,0,0,7,Flights|Hotels|Sightseeing
Pooja Mehta,9823456781,pooja.mehta@example.com,WhatsApp,Honeymoon,20-01-2026,24-09-1992,1,2,0,0,0,0,,Hotels|Sightseeing|Transfers
Ananya Iyer,9745123980,ananya.iyer@example.com,Direct Call,Solo,05-02-2026,18-11-1995,1,1,0,0,0,0,,Flights|Hotels
Kiran Patel,9920194821,kiran.patel@example.com,Instagram,Corporate,10-03-2026,03-08-1985,2,4,0,0,0,0,,Hotels|Conferences|Transfers`;

    const blob = new Blob([sampleCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'travelcrm_leads_sample.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Handle Drag & Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const processSelectedFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setParseError('Please upload a valid .csv file.');
      setSelectedFile(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setParseError('File size exceeds the 5 MB limit.');
      setSelectedFile(null);
      return;
    }
    setParseError(null);
    setSelectedFile(file);
  };

  // CSV Line Parser handling quotes
  const parseCsvLine = (text: string): string[] => {
    const result: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (char === '"' || char === "'") {
        inQuotes = !inQuotes;
      } else if ((char === ',' || char === '\t') && !inQuotes) {
        result.push(cur.trim());
        cur = '';
      } else {
        cur += char;
      }
    }
    result.push(cur.trim());
    return result.map((item) => item.replace(/^["']|["']$/g, '').trim());
  };

  // Validate and Advance to Step 2
  const handleValidateFile = () => {
    if (!selectedFile) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        if (!text) {
          setParseError('The selected file appears to be empty.');
          return;
        }

        const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
        if (lines.length < 2) {
          setParseError('CSV must contain a header row and at least one lead row.');
          return;
        }

        const headerLine = lines[0];
        const headers = parseCsvLine(headerLine).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));

        // Identify column indices
        const findCol = (...names: string[]) => {
          return headers.findIndex((h) => names.some((n) => h.includes(n.toLowerCase().replace(/[^a-z0-9]/g, ''))));
        };

        const idxName = findCol('name', 'fullname', 'client');
        const idxPhone = findCol('phone', 'mobile', 'contact');
        const idxEmail = findCol('email', 'mail');
        const idxReceived = findCol('receivedby', 'receivedvia', 'source', 'channel');
        const idxType = findCol('type', 'trip', 'leadtype');
        const idxTravelDate = findCol('traveldate', 'date', 'journey');
        const idxBirthDate = findCol('birthdate', 'dob');
        const idxRooms = findCol('rooms', 'room');
        const idxAdults = findCol('adults', 'adult');
        const idxChildBed = findCol('childrenwithbed', 'childwithbed');
        const idxChildNoBed = findCol('childrenwithoutbed', 'childnobed', 'children', 'child');
        const idxInfants = findCol('infants', 'infant');
        const idxExtraBeds = findCol('extrabeds', 'extrabed');
        const idxChildAges = findCol('childages', 'ages', 'age');
        const idxServices = findCol('servicesrequired', 'services', 'service');
        const idxDestination = findCol('destination', 'dest');

        const parsed: ParsedCsvLead[] = [];
        let skipped = 0;

        for (let i = 1; i < lines.length; i++) {
          const row = parseCsvLine(lines[i]);
          if (row.length === 0 || row.every((c) => !c)) {
            skipped++;
            continue;
          }

          const name = idxName !== -1 ? row[idxName] || '' : '';
          const phone = idxPhone !== -1 ? row[idxPhone] || '' : '';
          const email = idxEmail !== -1 ? row[idxEmail] || '' : '';

          // Row is valid if it has at least a Name or a Phone
          const isValid = Boolean(name.trim() || phone.trim());

          if (!isValid) {
            skipped++;
            continue;
          }

          const rawServices = idxServices !== -1 ? row[idxServices] : '';
          const servicesRequired = rawServices
            ? rawServices.split(/[,|]/).map((s) => s.trim()).filter(Boolean)
            : ['Hotels', 'Sightseeing'];

          parsed.push({
            id: `row-${i}-${Date.now().toString(36)}`,
            name: name.trim() || 'Guest Lead',
            phone: phone.trim() || 'N/A',
            email: email.trim() || 'N/A',
            receivedBy: idxReceived !== -1 ? row[idxReceived] : 'Website',
            type: idxType !== -1 && row[idxType] ? row[idxType] : 'Family',
            travelDate: idxTravelDate !== -1 && row[idxTravelDate] ? row[idxTravelDate] : '15-12-2025',
            birthDate: idxBirthDate !== -1 ? row[idxBirthDate] : undefined,
            rooms: idxRooms !== -1 && !isNaN(Number(row[idxRooms])) ? Number(row[idxRooms]) : 1,
            adults: idxAdults !== -1 && !isNaN(Number(row[idxAdults])) ? Number(row[idxAdults]) : 2,
            childWithBed: idxChildBed !== -1 && !isNaN(Number(row[idxChildBed])) ? Number(row[idxChildBed]) : 0,
            childNoBed: idxChildNoBed !== -1 && !isNaN(Number(row[idxChildNoBed])) ? Number(row[idxChildNoBed]) : 0,
            infants: idxInfants !== -1 && !isNaN(Number(row[idxInfants])) ? Number(row[idxInfants]) : 0,
            extraBeds: idxExtraBeds !== -1 && !isNaN(Number(row[idxExtraBeds])) ? Number(row[idxExtraBeds]) : 0,
            childAges: idxChildAges !== -1 ? row[idxChildAges] : undefined,
            servicesRequired,
            destination: idxDestination !== -1 && row[idxDestination] ? row[idxDestination] : undefined,
            isValid: true,
          });
        }

        if (parsed.length === 0) {
          setParseError('No valid lead rows could be extracted from this CSV.');
          return;
        }

        setParsedLeads(parsed);
        setSkippedCount(skipped);
        setParseError(null);
        setCurrentStep(2);
      } catch (err) {
        console.error('Error parsing CSV:', err);
        setParseError('Failed to parse CSV file. Please verify its formatting.');
      }
    };

    reader.readAsText(selectedFile);
  };

  // Final Execution in Step 4: Import all leads to context
  const handleFinalImport = () => {
    setIsImporting(true);

    try {
      parsedLeads.forEach((leadItem, index) => {
        let assignedAgent = 'Venkay';
        if (assigneeMode === 'Harish') {
          assignedAgent = 'Harish';
        } else if (assigneeMode === 'round-robin') {
          assignedAgent = index % 2 === 0 ? 'Venkay' : 'Harish';
        }

        const newLead: Omit<Lead, 'id' | 'leadId' | 'createdAt'> = {
          name: leadItem.name,
          phone: leadItem.phone,
          email: leadItem.email,
          assignee: assignedAgent,
          temperature: defaultTemperature,
          destination: leadItem.destination || defaultDestination || 'Goa, India',
          travelDate: leadItem.travelDate || '15-12-2025',
          tripDuration: defaultDuration,
          status: defaultStage,
          stage: defaultStage,
          receivedVia: leadItem.receivedBy || 'CSV Import',
          birthDate: leadItem.birthDate,
          departingCity: defaultCity,
          rooms: leadItem.rooms || 1,
          adults: leadItem.adults || 2,
          childWithBed: leadItem.childWithBed || 0,
          childNoBed: leadItem.childNoBed || 0,
          infants: leadItem.infants || 0,
          extraBeds: leadItem.extraBeds || 0,
          servicesRequired: leadItem.servicesRequired || ['Hotels', 'Sightseeing'],
          quotationStatus: 'pending',
        };

        addLead(newLead);
      });

      // Quick visual feedback then return to /leads
      setTimeout(() => {
        navigate('/leads');
      }, 500);
    } catch (e) {
      console.error('Failed to import leads:', e);
      setIsImporting(false);
    }
  };

  return (
    <div className="bg-[#F4F6FB] dark:bg-[#0E1324] min-h-[calc(100vh-56px)] p-6">
      {/* Top Back Navigation Link */}
      <button
        type="button"
        onClick={() => navigate('/leads')}
        className="text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Leads</span>
      </button>

      {/* Header Heading & Subtitle */}
      <div className="mt-2 text-left">
        <h1 className="text-[22px] font-bold text-[#0F172A] dark:text-white">
          Import leads
        </h1>
        <p className="text-[13.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
          Upload a CSV, assign the leads to your team and add their destinations.
        </p>
      </div>

      {/* 4-Step Wizard Stepper Bar */}
      <div className="mt-4 flex flex-wrap items-center gap-2 select-none">
        {/* Step 1 */}
        <button
          type="button"
          onClick={() => setCurrentStep(1)}
          className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
            currentStep === 1
              ? 'bg-[#5B46F6] text-white shadow-xs'
              : 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white'
          }`}
        >
          <span>1</span>
          <span>Upload</span>
        </button>

        {/* Step 2 */}
        <button
          type="button"
          disabled={parsedLeads.length === 0}
          onClick={() => parsedLeads.length > 0 && setCurrentStep(2)}
          className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
            currentStep === 2
              ? 'bg-[#5B46F6] text-white shadow-xs'
              : parsedLeads.length > 0
              ? 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white cursor-pointer'
              : 'text-[#94A3B8] dark:text-[#525E7A] opacity-60 cursor-not-allowed'
          }`}
        >
          <span>2</span>
          <span>Review</span>
        </button>

        {/* Step 3 */}
        <button
          type="button"
          disabled={parsedLeads.length === 0}
          onClick={() => parsedLeads.length > 0 && setCurrentStep(3)}
          className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
            currentStep === 3
              ? 'bg-[#5B46F6] text-white shadow-xs'
              : parsedLeads.length > 0
              ? 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white cursor-pointer'
              : 'text-[#94A3B8] dark:text-[#525E7A] opacity-60 cursor-not-allowed'
          }`}
        >
          <span>3</span>
          <span>Assign</span>
        </button>

        {/* Step 4 */}
        <button
          type="button"
          disabled={parsedLeads.length === 0}
          onClick={() => parsedLeads.length > 0 && setCurrentStep(4)}
          className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
            currentStep === 4
              ? 'bg-[#5B46F6] text-white shadow-xs'
              : parsedLeads.length > 0
              ? 'text-[#64748B] dark:text-[#8E98B8] hover:text-[#0F172A] dark:hover:text-white cursor-pointer'
              : 'text-[#94A3B8] dark:text-[#525E7A] opacity-60 cursor-not-allowed'
          }`}
        >
          <span>4</span>
          <span>Destinations</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* STEP 1: UPLOAD CSV CARD                                   */}
      {/* ========================================================= */}
      {currentStep === 1 && (
        <div className="mt-5 bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-sm overflow-hidden text-left animate-in fade-in duration-200">
          {/* Indigo Header Banner */}
          <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3.5 flex items-center gap-2 text-white font-semibold text-[14px]">
            <Upload className="w-4 h-4" />
            <span>Upload CSV</span>
          </div>

          <div className="p-6">
            {/* Dashed File Dropzone */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-[1.5px] border-dashed rounded-2xl py-11 px-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-white dark:bg-[#111629]/40 ${
                isDragging
                  ? 'border-[#5B46F6] dark:border-[#6366F1] bg-indigo-50/20 dark:bg-indigo-950/20'
                  : 'border-[#CBD5E1] dark:border-[#2E3A5C] hover:border-[#5B46F6] dark:hover:border-[#6366F1]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
              />

              <FileSpreadsheet className="w-7 h-7 text-[#5B46F6] dark:text-[#818CF8] mb-3 stroke-[1.75]" />

              {selectedFile ? (
                <div className="space-y-1">
                  <span className="text-[14.5px] font-semibold text-[#0F172A] dark:text-white flex items-center gap-2 justify-center">
                    <span>{selectedFile.name}</span>
                    <span className="text-[11px] font-normal px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                      {(selectedFile.size / 1024).toFixed(1)} KB
                    </span>
                  </span>
                  <p className="text-[12px] text-emerald-600 dark:text-emerald-400 font-medium">
                    File selected. Click "Validate file" below to inspect rows.
                  </p>
                </div>
              ) : (
                <h3 className="text-[14px] font-semibold text-[#0F172A] dark:text-white">
                  Choose a CSV file
                </h3>
              )}

              <p className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8] max-w-[740px] mt-1.5 leading-relaxed">
                CSV only, up to 5 MB. Columns: Name, Phone, Email, Received By, Type, Travel Date (DD-MM-YYYY), Birth Date, Rooms, Adults, Children With Bed, Children Without Bed, Infants, Extra Beds, their ages (e.g. 5|9), Services Required, ... (the old Children column still works)
              </p>
            </div>

            {/* Error Message */}
            {parseError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 flex items-center gap-2 text-red-600 dark:text-red-400 text-[13px]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{parseError}</span>
              </div>
            )}

            {/* Action Buttons Row */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {/* "Validate file" Button */}
              {selectedFile ? (
                <button
                  type="button"
                  onClick={handleValidateFile}
                  className="bg-gradient-to-r from-[#5B46F6] to-[#4F6EF7] hover:opacity-95 text-white rounded-full px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition active:scale-[0.98]"
                >
                  <Upload className="w-4 h-4" />
                  <span>Validate file</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="bg-[#A5A6F6] dark:bg-[#3730A3]/60 text-white/95 rounded-full px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-not-allowed"
                >
                  <Upload className="w-4 h-4" />
                  <span>Validate file</span>
                </button>
              )}

              {/* "Sample file" Button */}
              <button
                type="button"
                onClick={handleDownloadSample}
                className="bg-[#F1F5F9] dark:bg-[#1E2640] hover:bg-[#E2E8F0] dark:hover:bg-[#283252] text-[#334155] dark:text-[#CBD5E1] rounded-full px-4 py-2 text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Sample file</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* STEP 2: REVIEW PARSED LEADS                               */}
      {/* ========================================================= */}
      {currentStep === 2 && (
        <div className="mt-5 bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-sm overflow-hidden text-left animate-in fade-in duration-200">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3.5 flex items-center justify-between text-white font-semibold text-[14px]">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4" />
              <span>Review Parsed Leads</span>
            </div>
            <span className="text-[12px] bg-white/15 px-2.5 py-0.5 rounded-full font-medium">
              {parsedLeads.length} leads extracted
            </span>
          </div>

          <div className="p-6 space-y-5">
            {/* Stats Summary Bar */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 px-3.5 py-2 rounded-xl flex items-center gap-2 text-emerald-700 dark:text-emerald-300 text-[12.5px] font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>{parsedLeads.length} Valid Rows Ready for Import</span>
              </div>

              {skippedCount > 0 && (
                <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/40 px-3.5 py-2 rounded-xl flex items-center gap-2 text-amber-700 dark:text-amber-300 text-[12.5px] font-medium">
                  <AlertCircle className="w-4 h-4" />
                  <span>{skippedCount} Empty or Incomplete Rows Skipped</span>
                </div>
              )}
            </div>

            {/* Preview Table Container */}
            <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] dark:border-[#232C47]">
              <table className="w-full text-left text-[13px]">
                <thead className="bg-[#F8FAFC] dark:bg-[#111629] border-b border-[#E2E8F0] dark:border-[#232C47] text-[#64748B] dark:text-[#8E98B8] font-medium">
                  <tr>
                    <th className="py-2.5 px-4">#</th>
                    <th className="py-2.5 px-4">Name</th>
                    <th className="py-2.5 px-4">Phone</th>
                    <th className="py-2.5 px-4">Email</th>
                    <th className="py-2.5 px-4">Type</th>
                    <th className="py-2.5 px-4">Travel Date</th>
                    <th className="py-2.5 px-4">Travellers</th>
                    <th className="py-2.5 px-4">Services</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#232C47] text-[#334155] dark:text-[#CBD5E1]">
                  {parsedLeads.map((lead, idx) => (
                    <tr key={lead.id} className="hover:bg-slate-50/50 dark:hover:bg-[#1A2138]/50 transition-colors">
                      <td className="py-3 px-4 font-mono text-[11.5px] text-[#94A3B8]">{idx + 1}</td>
                      <td className="py-3 px-4 font-semibold text-[#0F172A] dark:text-white">{lead.name}</td>
                      <td className="py-3 px-4 font-mono text-[12px]">{lead.phone}</td>
                      <td className="py-3 px-4 text-[#64748B] dark:text-[#8E98B8] text-[12px]">{lead.email}</td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-[#1E2640] text-[#475569] dark:text-[#94A3B8]">
                          {lead.type || 'Standard'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[12px] font-mono">{lead.travelDate || '15-12-2025'}</td>
                      <td className="py-3 px-4 text-[12px]">
                        <span>{lead.adults || 2} Adults</span>
                        {Boolean(lead.childWithBed || lead.childNoBed) && (
                          <span className="text-[#64748B] dark:text-[#8E98B8]"> + {(lead.childWithBed || 0) + (lead.childNoBed || 0)} Kids</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1 max-w-[220px]">
                          {lead.servicesRequired?.map((srv, i) => (
                            <span
                              key={i}
                              className="px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-[10.5px] font-medium"
                            >
                              {srv}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Stepper Navigation Buttons */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="bg-[#F1F5F9] dark:bg-[#1E2640] hover:bg-[#E2E8F0] dark:hover:bg-[#283252] text-[#334155] dark:text-[#CBD5E1] rounded-full px-4 py-2 text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Upload</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="bg-gradient-to-r from-[#5B46F6] to-[#4F6EF7] hover:opacity-95 text-white rounded-full px-5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition active:scale-[0.98]"
              >
                <span>Continue to Assign</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* STEP 3: ASSIGN TEAM MEMBERS                               */}
      {/* ========================================================= */}
      {currentStep === 3 && (
        <div className="mt-5 bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-sm overflow-hidden text-left animate-in fade-in duration-200">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3.5 flex items-center gap-2 text-white font-semibold text-[14px]">
            <Users className="w-4 h-4" />
            <span>Assign Team Members</span>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-[15px] font-semibold text-[#0F172A] dark:text-white">
                Select Assignee for this Lead Batch
              </h3>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                Choose whether all {parsedLeads.length} leads should be assigned directly to one agent or rotated across team members.
              </p>
            </div>

            {/* Assignment Cards Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Option 1: Venkay (Support) */}
              <div
                onClick={() => setAssigneeMode('Venkay')}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                  assigneeMode === 'Venkay'
                    ? 'border-[#5B46F6] bg-indigo-50/30 dark:bg-indigo-950/20'
                    : 'border-[#E2E8F0] dark:border-[#232C47] hover:border-slate-300 dark:hover:border-[#2E3A5C]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#5B46F6] text-white flex items-center justify-center font-bold text-sm shrink-0">
                    V
                  </div>
                  <div>
                    <h4 className="text-[14px] font-semibold text-[#0F172A] dark:text-white">
                      Venkay
                    </h4>
                    <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                      Support Agent
                    </span>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-[#F1F5F9] dark:border-[#232C47] flex items-center justify-between text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                  <span>Assigns all {parsedLeads.length} leads</span>
                  {assigneeMode === 'Venkay' && (
                    <CheckCircle2 className="w-4 h-4 text-[#5B46F6] shrink-0" />
                  )}
                </div>
              </div>

              {/* Option 2: Harish (Admin) */}
              <div
                onClick={() => setAssigneeMode('Harish')}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                  assigneeMode === 'Harish'
                    ? 'border-[#5B46F6] bg-indigo-50/30 dark:bg-indigo-950/20'
                    : 'border-[#E2E8F0] dark:border-[#232C47] hover:border-slate-300 dark:hover:border-[#2E3A5C]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                    H
                  </div>
                  <div>
                    <h4 className="text-[14px] font-semibold text-[#0F172A] dark:text-white">
                      Harish
                    </h4>
                    <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                      Company Admin
                    </span>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-[#F1F5F9] dark:border-[#232C47] flex items-center justify-between text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                  <span>Assigns all {parsedLeads.length} leads</span>
                  {assigneeMode === 'Harish' && (
                    <CheckCircle2 className="w-4 h-4 text-[#5B46F6] shrink-0" />
                  )}
                </div>
              </div>

              {/* Option 3: Round Robin Distribution */}
              <div
                onClick={() => setAssigneeMode('round-robin')}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                  assigneeMode === 'round-robin'
                    ? 'border-[#5B46F6] bg-indigo-50/30 dark:bg-indigo-950/20'
                    : 'border-[#E2E8F0] dark:border-[#232C47] hover:border-slate-300 dark:hover:border-[#2E3A5C]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-purple-600 text-white flex items-center justify-center shrink-0">
                    <RotateCcw className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-[14px] font-semibold text-[#0F172A] dark:text-white">
                      Round Robin
                    </h4>
                    <span className="text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                      Even 50 / 50 Split
                    </span>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-[#F1F5F9] dark:border-[#232C47] flex items-center justify-between text-[11.5px] text-[#64748B] dark:text-[#8E98B8]">
                  <span>Rotates evenly across team</span>
                  {assigneeMode === 'round-robin' && (
                    <CheckCircle2 className="w-4 h-4 text-[#5B46F6] shrink-0" />
                  )}
                </div>
              </div>
            </div>

            {/* Stepper Navigation Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-[#F1F5F9] dark:border-[#232C47]">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="bg-[#F1F5F9] dark:bg-[#1E2640] hover:bg-[#E2E8F0] dark:hover:bg-[#283252] text-[#334155] dark:text-[#CBD5E1] rounded-full px-4 py-2 text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Review</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentStep(4)}
                className="bg-gradient-to-r from-[#5B46F6] to-[#4F6EF7] hover:opacity-95 text-white rounded-full px-5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition active:scale-[0.98]"
              >
                <span>Continue to Destinations</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* STEP 4: DESTINATIONS & FINAL IMPORT                       */}
      {/* ========================================================= */}
      {currentStep === 4 && (
        <div className="mt-5 bg-white dark:bg-[#151B2E] rounded-2xl border border-[#E2E8F0] dark:border-[#232C47] shadow-sm overflow-hidden text-left animate-in fade-in duration-200">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-[#5B46F6] to-[#6366F1] px-5 py-3.5 flex items-center gap-2 text-white font-semibold text-[14px]">
            <MapPin className="w-4 h-4" />
            <span>Destinations & Default Parameters</span>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-[15px] font-semibold text-[#0F172A] dark:text-white">
                Set Default Travel Preferences for Batch
              </h3>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#8E98B8] mt-0.5">
                These settings will apply to imported leads where the CSV did not specify a unique destination or stage.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Default Destination */}
              <div>
                <label className="text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] block mb-1.5">
                  Default Destination
                </label>
                <select
                  value={defaultDestination}
                  onChange={(e) => setDefaultDestination(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white text-[13.5px] outline-none focus:border-[#5B46F6]"
                >
                  <option value="Goa, India">Goa, India</option>
                  <option value="Kerala, India">Kerala, India</option>
                  <option value="Dubai, UAE">Dubai, UAE</option>
                  <option value="Bali, Indonesia">Bali, Indonesia</option>
                  <option value="Thailand">Thailand</option>
                  <option value="Kashmir, India">Kashmir, India</option>
                  <option value="Europe Tour">Europe Tour</option>
                  <option value="Singapore">Singapore</option>
                  <option value="Maldives">Maldives</option>
                  {masterDestinations?.map((dest) => (
                    <option key={dest.id} value={`${dest.name}, ${dest.country}`}>
                      {dest.name}, {dest.country}
                    </option>
                  ))}
                </select>
              </div>

              {/* Default Departing City */}
              <div>
                <label className="text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] block mb-1.5">
                  Departing City
                </label>
                <input
                  type="text"
                  value={defaultCity}
                  onChange={(e) => setDefaultCity(e.target.value)}
                  placeholder="e.g. Bengaluru, Mumbai, Delhi"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white text-[13.5px] outline-none focus:border-[#5B46F6]"
                />
              </div>

              {/* Trip Duration */}
              <div>
                <label className="text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] block mb-1.5">
                  Trip Duration
                </label>
                <input
                  type="text"
                  value={defaultDuration}
                  onChange={(e) => setDefaultDuration(e.target.value)}
                  placeholder="e.g. 4 Nights / 5 Days"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white text-[13.5px] outline-none focus:border-[#5B46F6]"
                />
              </div>

              {/* Initial Stage */}
              <div>
                <label className="text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] block mb-1.5">
                  Initial Lead Stage
                </label>
                <select
                  value={defaultStage}
                  onChange={(e) => setDefaultStage(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#26304D] bg-white dark:bg-[#111629] text-[#0F172A] dark:text-white text-[13.5px] outline-none focus:border-[#5B46F6]"
                >
                  <option value="New Lead">New Lead</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Quoted">Quoted</option>
                  <option value="Follow-up">Follow-up</option>
                </select>
              </div>

              {/* Temperature */}
              <div>
                <label className="text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] block mb-1.5">
                  Lead Temperature
                </label>
                <div className="flex items-center gap-3">
                  {(['Hot', 'Warm', 'Cold'] as LeadTemperature[]).map((temp) => (
                    <button
                      key={temp}
                      type="button"
                      onClick={() => setDefaultTemperature(temp)}
                      className={`px-4 py-2 rounded-xl text-[12.5px] font-semibold transition cursor-pointer border ${
                        defaultTemperature === temp
                          ? temp === 'Hot'
                            ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 border-rose-300 dark:border-rose-800'
                            : temp === 'Warm'
                            ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 border-amber-300 dark:border-amber-800'
                            : 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 border-blue-300 dark:border-blue-800'
                          : 'border-[#E2E8F0] dark:border-[#26304D] text-[#64748B] dark:text-[#8E98B8] hover:border-slate-300'
                      }`}
                    >
                      {temp}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Stepper Navigation & Final CTA */}
            <div className="flex items-center justify-between pt-6 border-t border-[#F1F5F9] dark:border-[#232C47]">
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="bg-[#F1F5F9] dark:bg-[#1E2640] hover:bg-[#E2E8F0] dark:hover:bg-[#283252] text-[#334155] dark:text-[#CBD5E1] rounded-full px-4 py-2 text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Assign</span>
              </button>

              <button
                type="button"
                disabled={isImporting}
                onClick={handleFinalImport}
                className="bg-gradient-to-r from-[#5B46F6] to-[#4F6EF7] hover:opacity-95 text-white rounded-full px-6 py-2.5 text-[13.5px] font-semibold inline-flex items-center gap-2 shadow-sm cursor-pointer transition active:scale-[0.98]"
              >
                {isImporting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Importing...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Import {parsedLeads.length} Leads</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImportLeadsPage;
