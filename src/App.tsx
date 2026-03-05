/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Download, 
  Upload, 
  Palette, 
  Users, 
  Settings, 
  Layout, 
  Eye, 
  Edit3, 
  FileText, 
  CheckCircle, 
  AlertCircle,
  Linkedin,
  Globe,
  Phone,
  Mail,
  Briefcase,
  User,
  ExternalLink,
  Save,
  Archive,
  Copy,
  Check,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import JSZip from 'jszip';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---

interface Employee {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
}

interface DesignSettings {
  logo: string; // Base64
  logoSize: number;
  logoAlign: 'left' | 'center' | 'right';
  primaryColor: string;
  secondaryColor: string;
  textColor: string;
  
  // Background options
  bgType: 'solid' | 'gradient' | 'image';
  backgroundColor: string;
  bgGradient: string;
  bgImage: string;

  // Style specific
  style: 'Classic' | 'Modern' | 'Geometric' | 'Banner';
  classicBorderWidth: number;
  classicBorderColor: string;
  modernDividerWidth: number;
  modernDividerColor: string;
  
  // Icon settings
  showIcons: boolean;
  iconSize: number;
  iconColor: string;

  companyWebsite: string;
}

interface GeneratedSignature {
  id: string;
  employeeId: string;
  employeeName: string;
  html: string;
  timestamp: number;
}

// --- Constants ---

const DEFAULT_DESIGN: DesignSettings = {
  logo: '',
  logoSize: 100,
  logoAlign: 'left',
  primaryColor: '#004a8e', // Conexão Implantes Blue
  secondaryColor: '#c5a059', // Conexão Implantes Gold
  textColor: '#333333',
  
  bgType: 'solid',
  backgroundColor: '#ffffff',
  bgGradient: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%)',
  bgImage: '',

  style: 'Modern',
  classicBorderWidth: 4,
  classicBorderColor: '#004a8e',
  modernDividerWidth: 2,
  modernDividerColor: '#c5a059',
  
  showIcons: true,
  iconSize: 14,
  iconColor: '#004a8e',

  companyWebsite: 'https://www.conexao.com.br'
};

// --- HTML Signature Generator ---

const formatPhone = (phone: string) => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 11) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
  } else if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
};

const generateSignatureHtml = (employee: Employee, design: DesignSettings): string => {
  const { name, role, phone: rawPhone, email } = employee;
  const phone = formatPhone(rawPhone);
  const { 
    logo, logoSize, logoAlign, 
    primaryColor, secondaryColor, textColor, 
    bgType, backgroundColor, bgGradient, bgImage,
    style, classicBorderWidth, classicBorderColor,
    modernDividerWidth, modernDividerColor,
    showIcons, iconSize, iconColor,
    companyWebsite 
  } = design;

  const logoHtml = logo 
    ? `<img src="${logo}" width="${logoSize}" style="display: block; width: ${logoSize}px; height: auto; border: 0;" alt="Logo" />`
    : `<div style="width: ${logoSize}px; height: 40px; background-color: ${primaryColor}; color: #fff; display: flex; align-items: center; justify-content: center; font-family: Arial, sans-serif; font-size: 10px; font-weight: bold;">LOGO</div>`;

  const commonStyles = `font-family: Arial, Helvetica, sans-serif; color: ${textColor}; line-height: 1.4;`;
  
  // Background styling
  let bgStyle = `background-color: ${backgroundColor};`;
  if (bgType === 'gradient') {
    bgStyle += ` background: ${bgGradient};`;
  } else if (bgType === 'image' && bgImage) {
    bgStyle += ` background-image: url('${bgImage}'); background-size: cover; background-position: center;`;
  }

  const getIcon = (type: 'phone' | 'email' | 'web') => {
    if (!showIcons) return '';
    const cleanColor = iconColor.replace('#', '');
    const icons = {
      phone: `https://img.icons8.com/material-rounded/32/${cleanColor}/phone--v1.png`,
      email: `https://img.icons8.com/material-rounded/32/${cleanColor}/mail.png`,
      web: `https://img.icons8.com/material-rounded/32/${cleanColor}/domain.png`
    };
    return `<img src="${icons[type]}" width="${iconSize}" height="${iconSize}" style="margin-right: 8px; vertical-align: middle; display: inline-block;" />`;
  };

  const alignStyle = logoAlign === 'center' ? 'text-align: center;' : logoAlign === 'right' ? 'text-align: right;' : 'text-align: left;';
  const logoCellAlign = logoAlign === 'center' ? 'center' : logoAlign === 'right' ? 'right' : 'left';

  // Templates based on style
  switch (style) {
    case 'Classic':
      return `
        <table cellpadding="0" cellspacing="0" border="0" style="${commonStyles} ${bgStyle} width: 100%; max-width: 500px;">
          <tr>
            <td style="padding: 20px; border-left: ${classicBorderWidth}px solid ${classicBorderColor};">
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td align="${logoCellAlign}" style="padding-bottom: 10px;">
                    ${logoHtml}
                  </td>
                </tr>
                <tr>
                  <td style="${alignStyle}">
                    <span style="font-size: 18px; font-weight: bold; color: ${primaryColor};">${name}</span><br />
                    <span style="font-size: 14px; color: ${secondaryColor}; font-style: italic;">${role}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top: 15px; font-size: 12px; ${alignStyle}">
                    <table cellpadding="0" cellspacing="0" border="0" style="display: inline-table;">
                      <tr><td style="padding-bottom: 3px;">${getIcon('phone')}<strong style="color: ${iconColor};">${!showIcons ? 'T: ' : ''}</strong> ${phone}</td></tr>
                      <tr><td style="padding-bottom: 3px;">${getIcon('email')}<strong style="color: ${iconColor};">${!showIcons ? 'E: ' : ''}</strong> <a href="mailto:${email}" style="color: ${textColor}; text-decoration: none;">${email}</a></td></tr>
                      <tr><td style="padding-bottom: 3px;">${getIcon('web')}<strong style="color: ${iconColor};">${!showIcons ? 'W: ' : ''}</strong> <a href="${companyWebsite}" style="color: ${textColor}; text-decoration: none;">${companyWebsite.replace('https://', '')}</a></td></tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      `;

    case 'Geometric':
      return `
        <table cellpadding="0" cellspacing="0" border="0" style="${commonStyles} ${bgStyle} width: 100%; max-width: 500px; border-radius: 8px; overflow: hidden;">
          <tr>
            <td width="150" bgcolor="${primaryColor}" valign="middle" align="center" style="padding: 20px;">
              ${logoHtml}
            </td>
            <td style="padding: 25px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td>
                    <span style="font-size: 22px; font-weight: 800; color: ${primaryColor}; text-transform: uppercase; letter-spacing: 1px;">${name}</span><br />
                    <span style="font-size: 12px; color: ${secondaryColor}; font-weight: bold; letter-spacing: 2px; text-transform: uppercase;">${role}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top: 20px;">
                    <table cellpadding="0" cellspacing="0" border="0" style="font-size: 11px;">
                      <tr>
                        <td style="padding-bottom: 5px;">
                          <span style="background-color: ${primaryColor}; color: #fff; padding: 2px 6px; border-radius: 4px; margin-right: 8px; font-weight: bold;">TEL</span>
                          <a href="tel:${phone}" style="color: ${textColor}; text-decoration: none;">${phone}</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding-bottom: 5px;">
                          <span style="background-color: ${primaryColor}; color: #fff; padding: 2px 6px; border-radius: 4px; margin-right: 8px; font-weight: bold;">MAIL</span>
                          <a href="mailto:${email}" style="color: ${textColor}; text-decoration: none;">${email}</a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      `;

    case 'Banner':
      return `
        <table cellpadding="0" cellspacing="0" border="0" style="${commonStyles} ${bgStyle} width: 100%; max-width: 500px;">
          <tr>
            <td bgcolor="${primaryColor}" style="height: 5px;"></td>
          </tr>
          <tr>
            <td style="padding: 25px 20px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td valign="top">
                    <span style="font-size: 24px; font-weight: 300; color: ${primaryColor};">${name.split(' ')[0]} <strong style="font-weight: 800;">${name.split(' ').slice(1).join(' ')}</strong></span><br />
                    <span style="font-size: 13px; color: #888; text-transform: uppercase; letter-spacing: 1px;">${role}</span>
                  </td>
                  <td align="right" valign="top">
                    ${logoHtml}
                  </td>
                </tr>
                <tr>
                  <td colspan="2" style="padding-top: 20px;">
                    <div style="height: 1px; background-color: #eee; width: 100%;"></div>
                  </td>
                </tr>
                <tr>
                  <td colspan="2" style="padding-top: 15px;">
                    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="font-size: 12px;">
                      <tr>
                        <td>${getIcon('phone')} ${phone}</td>
                        <td align="center">${getIcon('email')} ${email}</td>
                        <td align="right">${getIcon('web')} ${companyWebsite.replace('https://', '')}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td bgcolor="${secondaryColor}" style="height: 3px;"></td>
          </tr>
        </table>
      `;

    case 'Modern':
    default:
      return `
        <table cellpadding="0" cellspacing="0" border="0" style="${commonStyles} ${bgStyle} width: 100%; max-width: 500px;">
          <tr>
            <td style="padding: 20px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td width="${logoSize + 20}" valign="middle" align="${logoCellAlign}" style="border-right: ${modernDividerWidth}px solid ${modernDividerColor}; padding-right: 20px;">
                    ${logoHtml}
                  </td>
                  <td valign="middle" style="padding-left: 20px; ${alignStyle}">
                    <span style="font-size: 20px; font-weight: bold; color: ${primaryColor}; margin: 0;">${name}</span><br />
                    <span style="font-size: 14px; color: ${secondaryColor}; font-weight: 500;">${role}</span>
                    <table cellpadding="0" cellspacing="0" border="0" style="margin-top: 12px; font-size: 12px; display: inline-table;">
                      <tr>
                        <td style="padding-bottom: 4px;">
                          ${getIcon('phone')}
                          <a href="tel:${phone}" style="color: ${textColor}; text-decoration: none;">${phone}</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding-bottom: 4px;">
                          ${getIcon('email')}
                          <a href="mailto:${email}" style="color: ${textColor}; text-decoration: none;">${email}</a>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          ${getIcon('web')}
                          <a href="${companyWebsite}" style="color: ${primaryColor}; text-decoration: none; font-weight: bold;">${companyWebsite.replace('https://', '')}</a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      `;
  }
};

// --- Components ---

const TabButton = ({ active, onClick, icon: Icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center gap-2 px-6 py-3 font-medium transition-all relative",
      active ? "text-[#c5a059]" : "text-slate-400 hover:text-slate-200"
    )}
  >
    <Icon size={18} />
    <span>{label}</span>
    {active && (
      <motion.div
        layoutId="activeTab"
        className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#c5a059]"
      />
    )}
  </button>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<'config' | 'import' | 'design' | 'manage'>('config');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [design, setDesign] = useState<DesignSettings>(DEFAULT_DESIGN);
  const [generated, setGenerated] = useState<GeneratedSignature[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copySuccess, setCopySuccess] = useState<string | null>(null);

  // --- Handlers ---

  const handleAddEmployee = () => {
    const newEmp: Employee = {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      role: '',
      phone: '',
      email: ''
    };
    setEmployees([...employees, newEmp]);
  };

  const handleUpdateEmployee = (id: string, field: keyof Employee, value: string) => {
    setEmployees(employees.map(emp => emp.id === id ? { ...emp, [field]: value } : emp));
  };

  const handleRemoveEmployee = (id: string) => {
    setEmployees(employees.filter(emp => emp.id !== id));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split(/\r?\n/);
      const newEmployees: Employee[] = [];

      // Simple CSV parsing (skipping header)
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        // Detect separator (comma or semicolon)
        const commaCount = (line.match(/,/g) || []).length;
        const semicolonCount = (line.match(/;/g) || []).length;
        const separator = semicolonCount > commaCount ? ';' : ',';

        const cols = line.split(separator);
        if (cols.length >= 4) {
          newEmployees.push({
            id: Math.random().toString(36).substr(2, 9),
            name: cols[0]?.trim() || '',
            role: cols[1]?.trim() || '',
            phone: cols[2]?.trim() || '',
            email: cols[3]?.trim() || ''
          });
        }
      }
      setEmployees([...employees, ...newEmployees]);
    };
    reader.readAsText(file);
  };

  const handleDownloadTemplate = () => {
    const headers = 'Nome,Cargo,Telefone,E-mail\n';
    const example = 'João Silva,Gerente de Vendas,11999998888,joao.silva@empresa.com.br\n';
    // Add UTF-8 BOM for Excel compatibility
    const blob = new Blob(['\uFEFF' + headers + example], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'modelo_assinaturas.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setDesign({ ...design, logo: event.target?.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateAll = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const newGenerated = employees.map(emp => ({
        id: Math.random().toString(36).substr(2, 9),
        employeeId: emp.id,
        employeeName: emp.name,
        html: generateSignatureHtml(emp, design),
        timestamp: Date.now()
      }));
      setGenerated(newGenerated);
      setIsGenerating(false);
      setActiveTab('manage');
    }, 1500);
  };

  const downloadHtml = (sig: GeneratedSignature) => {
    const blob = new Blob([sig.html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = sig.employeeName.toLowerCase().replace(/\s+/g, '_') || 'signature';
    a.href = url;
    a.download = `ass_${slug}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadAllZip = async () => {
    const zip = new JSZip();
    generated.forEach(sig => {
      const slug = sig.employeeName.toLowerCase().replace(/\s+/g, '_') || 'signature';
      zip.file(`ass_${slug}.html`, sig.html);
    });
    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'signatures_bundle.zip';
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopySuccess(id);
    setTimeout(() => setCopySuccess(null), 2000);
  };

  const handleDeleteGenerated = (id: string) => {
    setGenerated(generated.filter(g => g.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-slate-200 font-sans selection:bg-[#c5a059]/30">
      {/* Header */}
      <header className="border-b border-white/5 bg-[#0d0d10]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#004a8e] to-[#c5a059] rounded-xl flex items-center justify-center shadow-lg shadow-[#004a8e]/20">
              <Edit3 className="text-white" size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">Signature Studio <span className="text-[#c5a059]">Pro</span></h1>
              <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Enterprise Solution</p>
            </div>
          </div>

          <nav className="flex items-center bg-white/5 rounded-full p-1 border border-white/5">
            <TabButton active={activeTab === 'config'} onClick={() => setActiveTab('config')} icon={Settings} label="Config" />
            <TabButton active={activeTab === 'import'} onClick={() => setActiveTab('import')} icon={Users} label="Dados" />
            <TabButton active={activeTab === 'design'} onClick={() => setActiveTab('design')} icon={Palette} label="Design" />
            <TabButton active={activeTab === 'manage'} onClick={() => setActiveTab('manage')} icon={Archive} label="Materiais" />
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-xs font-medium text-slate-400">Status</span>
              <span className="text-[10px] flex items-center gap-1 text-emerald-500 uppercase font-bold tracking-tighter">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Online
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        <AnimatePresence mode="wait">
          {/* Tab: Config */}
          {activeTab === 'config' && (
            <motion.div
              key="config"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-[#121216] border border-white/5 rounded-2xl p-8 space-y-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Settings className="text-[#c5a059]" size={24} />
                    <h2 className="text-xl font-semibold text-white">Configurações Gerais</h2>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-2">Website da Empresa</label>
                      <div className="relative">
                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                        <input
                          type="text"
                          value={design.companyWebsite}
                          onChange={(e) => setDesign({ ...design, companyWebsite: e.target.value })}
                          placeholder="https://suaempresa.com.br"
                          className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:border-[#c5a059]/50 focus:ring-1 focus:ring-[#c5a059]/50 outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-2">Logo da Empresa</label>
                      <div className="flex items-center gap-6 p-6 bg-black/40 border border-dashed border-white/10 rounded-xl">
                        <div className="w-24 h-24 bg-white/5 rounded-lg flex items-center justify-center overflow-hidden border border-white/5">
                          {design.logo ? (
                            <img src={design.logo} alt="Logo Preview" className="max-w-full max-h-full object-contain" />
                          ) : (
                            <Layout className="text-slate-600" size={32} />
                          )}
                        </div>
                        <div className="flex-1 space-y-3">
                          <p className="text-xs text-slate-500">Recomendado: PNG transparente, 300x120px.</p>
                          <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#004a8e] hover:bg-[#004a8e]/80 text-white rounded-lg cursor-pointer transition-all text-sm font-medium">
                            <Upload size={16} />
                            Upload Logo
                            <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                          </label>
                        </div>
                      </div>
                      <div className="mt-4 flex items-start gap-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                        <AlertCircle className="text-amber-500 shrink-0" size={16} />
                        <p className="text-[10px] text-amber-200/80 leading-relaxed">
                          Atenção: Logos em Base64 podem não carregar em alguns clientes de e-mail. Para produção, recomendamos hospedar a imagem em um servidor externo e usar a URL.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-[#004a8e]/20 to-transparent border border-[#004a8e]/30 rounded-2xl p-8 flex flex-col justify-center items-center text-center space-y-6">
                  <div className="w-20 h-20 bg-[#004a8e] rounded-full flex items-center justify-center shadow-2xl shadow-[#004a8e]/40">
                    <CheckCircle className="text-white" size={40} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-white">Pronto para Começar?</h3>
                    <p className="text-slate-400 max-w-xs mx-auto">Configure os dados da sua empresa e importe a lista de colaboradores para gerar as assinaturas.</p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('import')}
                    className="px-8 py-3 bg-[#c5a059] hover:bg-[#c5a059]/90 text-white font-bold rounded-xl transition-all shadow-lg shadow-[#c5a059]/20 flex items-center gap-2"
                  >
                    Próximo Passo <Users size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Tab: Import */}
          {activeTab === 'import' && (
            <motion.div
              key="import"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Importar Colaboradores</h2>
                  <p className="text-slate-500 text-sm">Adicione manualmente ou importe via CSV.</p>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={handleDownloadTemplate}
                    className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 rounded-xl transition-all text-sm font-medium"
                  >
                    <FileText size={16} />
                    Baixar Modelo
                  </button>
                  <label className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 rounded-xl cursor-pointer transition-all text-sm font-medium">
                    <Upload size={16} />
                    Importar CSV
                    <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
                  </label>
                  <button 
                    onClick={handleAddEmployee}
                    className="flex items-center gap-2 px-4 py-2 bg-[#004a8e] hover:bg-[#004a8e]/80 text-white rounded-xl transition-all text-sm font-medium"
                  >
                    <Plus size={16} />
                    Adicionar Manual
                  </button>
                </div>
              </div>

              <div className="bg-[#121216] border border-white/5 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-white/5 border-b border-white/5">
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Nome</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Cargo</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Telefone</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">E-mail</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {employees.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-20 text-center">
                            <div className="flex flex-col items-center gap-4 opacity-30">
                              <Users size={48} />
                              <p className="text-sm">Nenhum colaborador adicionado ainda.</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        employees.map((emp) => (
                          <tr key={emp.id} className="hover:bg-white/[0.02] transition-colors group">
                            <td className="px-6 py-4">
                              <input
                                type="text"
                                value={emp.name}
                                onChange={(e) => handleUpdateEmployee(emp.id, 'name', e.target.value)}
                                placeholder="Nome Completo"
                                className="bg-transparent border-none outline-none w-full text-sm text-white focus:text-[#c5a059]"
                              />
                            </td>
                            <td className="px-6 py-4">
                              <input
                                type="text"
                                value={emp.role}
                                onChange={(e) => handleUpdateEmployee(emp.id, 'role', e.target.value)}
                                placeholder="Cargo"
                                className="bg-transparent border-none outline-none w-full text-sm text-slate-300"
                              />
                            </td>
                            <td className="px-6 py-4">
                              <input
                                type="text"
                                value={emp.phone}
                                onChange={(e) => handleUpdateEmployee(emp.id, 'phone', e.target.value)}
                                placeholder="(00) 00000-0000"
                                className="bg-transparent border-none outline-none w-full text-sm text-slate-300"
                              />
                            </td>
                            <td className="px-6 py-4">
                              <input
                                type="email"
                                value={emp.email}
                                onChange={(e) => handleUpdateEmployee(emp.id, 'email', e.target.value)}
                                placeholder="email@empresa.com"
                                className="bg-transparent border-none outline-none w-full text-sm text-slate-300"
                              />
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button 
                                onClick={() => handleRemoveEmployee(emp.id)}
                                className="p-2 text-slate-600 hover:text-red-500 transition-colors"
                              >
                                <Trash2 size={18} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {employees.length > 0 && (
                <div className="flex justify-end">
                  <button 
                    onClick={() => setActiveTab('design')}
                    className="px-8 py-3 bg-[#004a8e] hover:bg-[#004a8e]/90 text-white font-bold rounded-xl transition-all shadow-lg shadow-[#004a8e]/20"
                  >
                    Personalizar Estilo
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* Tab: Design */}
          {activeTab === 'design' && (
            <motion.div
              key="design"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-[#121216] border border-white/5 rounded-2xl p-6 space-y-6 overflow-y-auto max-h-[70vh] custom-scrollbar">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Palette size={20} className="text-[#c5a059]" />
                    Personalização
                  </h3>

                  <div className="space-y-6">
                    {/* Template Selection */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Template</label>
                      <div className="grid grid-cols-2 gap-2">
                        {(['Classic', 'Modern', 'Geometric', 'Banner'] as const).map((s) => (
                          <button
                            key={s}
                            onClick={() => setDesign({ ...design, style: s })}
                            className={cn(
                              "px-4 py-2 rounded-lg text-xs font-semibold border transition-all",
                              design.style === s 
                                ? "bg-[#c5a059] border-[#c5a059] text-white" 
                                : "bg-white/5 border-white/10 text-slate-400 hover:border-white/20"
                            )}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Logo Customization */}
                    <div className="space-y-4 pt-4 border-t border-white/5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Logo</label>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-1">Tamanho (px)</label>
                          <input 
                            type="number" 
                            value={design.logoSize} 
                            onChange={(e) => setDesign({ ...design, logoSize: parseInt(e.target.value) || 100 })}
                            className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-xs outline-none focus:border-[#c5a059]/50"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-1">Alinhamento</label>
                          <select 
                            value={design.logoAlign}
                            onChange={(e) => setDesign({ ...design, logoAlign: e.target.value as any })}
                            className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-xs outline-none focus:border-[#c5a059]/50 text-white"
                          >
                            <option value="left">Esquerda</option>
                            <option value="center">Centro</option>
                            <option value="right">Direita</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Background Customization */}
                    <div className="space-y-4 pt-4 border-t border-white/5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Fundo</label>
                      <div className="flex gap-2">
                        {(['solid', 'gradient', 'image'] as const).map((t) => (
                          <button
                            key={t}
                            onClick={() => setDesign({ ...design, bgType: t })}
                            className={cn(
                              "flex-1 py-1.5 rounded-lg text-[10px] font-bold uppercase border transition-all",
                              design.bgType === t 
                                ? "bg-[#004a8e] border-[#004a8e] text-white" 
                                : "bg-white/5 border-white/10 text-slate-500"
                            )}
                          >
                            {t === 'solid' ? 'Sólido' : t === 'gradient' ? 'Gradiente' : 'Imagem'}
                          </button>
                        ))}
                      </div>

                      {design.bgType === 'solid' && (
                        <div className="flex items-center gap-3">
                          <input 
                            type="color" 
                            value={design.backgroundColor} 
                            onChange={(e) => setDesign({ ...design, backgroundColor: e.target.value })}
                            className="w-8 h-8 rounded bg-transparent border-none cursor-pointer"
                          />
                          <span className="text-xs font-mono text-slate-400 uppercase">{design.backgroundColor}</span>
                        </div>
                      )}

                      {design.bgType === 'gradient' && (
                        <div className="space-y-2">
                          <input 
                            type="text" 
                            value={design.bgGradient} 
                            onChange={(e) => setDesign({ ...design, bgGradient: e.target.value })}
                            placeholder="linear-gradient(...)"
                            className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-[10px] outline-none focus:border-[#c5a059]/50 text-slate-300"
                          />
                          <p className="text-[9px] text-slate-500 italic">Ex: linear-gradient(135deg, #fff 0%, #eee 100%)</p>
                        </div>
                      )}

                      {design.bgType === 'image' && (
                        <div className="space-y-2">
                          <input 
                            type="text" 
                            value={design.bgImage} 
                            onChange={(e) => setDesign({ ...design, bgImage: e.target.value })}
                            placeholder="URL da Imagem"
                            className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-[10px] outline-none focus:border-[#c5a059]/50 text-slate-300"
                          />
                        </div>
                      )}
                    </div>

                    {/* Style Specific Customization */}
                    <div className="space-y-4 pt-4 border-t border-white/5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                        Ajustes do Estilo {design.style}
                      </label>
                      
                      {design.style === 'Classic' && (
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-1">Espessura Borda</label>
                            <input 
                              type="number" 
                              value={design.classicBorderWidth} 
                              onChange={(e) => setDesign({ ...design, classicBorderWidth: parseInt(e.target.value) || 0 })}
                              className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-xs outline-none focus:border-[#c5a059]/50"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-1">Cor da Borda</label>
                            <input 
                              type="color" 
                              value={design.classicBorderColor} 
                              onChange={(e) => setDesign({ ...design, classicBorderColor: e.target.value })}
                              className="w-full h-8 rounded bg-transparent border-none cursor-pointer"
                            />
                          </div>
                        </div>
                      )}

                      {design.style === 'Modern' && (
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-1">Espessura Divisor</label>
                            <input 
                              type="number" 
                              value={design.modernDividerWidth} 
                              onChange={(e) => setDesign({ ...design, modernDividerWidth: parseInt(e.target.value) || 0 })}
                              className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-xs outline-none focus:border-[#c5a059]/50"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-1">Cor do Divisor</label>
                            <input 
                              type="color" 
                              value={design.modernDividerColor} 
                              onChange={(e) => setDesign({ ...design, modernDividerColor: e.target.value })}
                              className="w-full h-8 rounded bg-transparent border-none cursor-pointer"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Icon Customization */}
                    <div className="space-y-4 pt-4 border-t border-white/5">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Ícones</label>
                        <button 
                          onClick={() => setDesign({ ...design, showIcons: !design.showIcons })}
                          className={cn(
                            "w-10 h-5 rounded-full relative transition-all",
                            design.showIcons ? "bg-[#c5a059]" : "bg-white/10"
                          )}
                        >
                          <div className={cn(
                            "absolute top-1 w-3 h-3 rounded-full bg-white transition-all",
                            design.showIcons ? "left-6" : "left-1"
                          )} />
                        </button>
                      </div>

                      {design.showIcons && (
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-1">Tamanho</label>
                            <input 
                              type="number" 
                              value={design.iconSize} 
                              onChange={(e) => setDesign({ ...design, iconSize: parseInt(e.target.value) || 12 })}
                              className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-xs outline-none focus:border-[#c5a059]/50"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-1">Cor</label>
                            <input 
                              type="color" 
                              value={design.iconColor} 
                              onChange={(e) => setDesign({ ...design, iconColor: e.target.value })}
                              className="w-full h-8 rounded bg-transparent border-none cursor-pointer"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Global Colors */}
                    <div className="space-y-4 pt-4 border-t border-white/5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Cores Globais</label>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[9px] text-slate-500 mb-1">Primária</label>
                          <input type="color" value={design.primaryColor} onChange={(e) => setDesign({ ...design, primaryColor: e.target.value })} className="w-full h-8 rounded cursor-pointer" />
                        </div>
                        <div>
                          <label className="block text-[9px] text-slate-500 mb-1">Secundária</label>
                          <input type="color" value={design.secondaryColor} onChange={(e) => setDesign({ ...design, secondaryColor: e.target.value })} className="w-full h-8 rounded cursor-pointer" />
                        </div>
                        <div>
                          <label className="block text-[9px] text-slate-500 mb-1">Texto</label>
                          <input type="color" value={design.textColor} onChange={(e) => setDesign({ ...design, textColor: e.target.value })} className="w-full h-8 rounded cursor-pointer" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={handleGenerateAll}
                  disabled={employees.length === 0 || isGenerating}
                  className="w-full py-4 bg-[#c5a059] hover:bg-[#c5a059]/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-2xl transition-all shadow-xl shadow-[#c5a059]/20 flex items-center justify-center gap-3 text-lg"
                >
                  {isGenerating ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Gerando...
                    </>
                  ) : (
                    <>
                      <Save size={20} />
                      Gerar Assinaturas ({employees.length})
                    </>
                  )}
                </button>
              </div>

              <div className="lg:col-span-2 space-y-6">
                <div className="bg-[#121216] border border-white/5 rounded-2xl p-8 min-h-[400px] flex flex-col">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <Eye size={20} className="text-[#004a8e]" />
                      Preview em Tempo Real
                    </h3>
                    <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/5">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Visualização Desktop</span>
                    </div>
                  </div>

                  <div className="flex-1 flex items-center justify-center p-10 bg-black/20 rounded-xl border border-white/5 border-dashed">
                    {employees.length > 0 ? (
                      <div 
                        className="bg-white shadow-2xl rounded-sm overflow-hidden"
                        dangerouslySetInnerHTML={{ __html: generateSignatureHtml(employees[0], design) }}
                      />
                    ) : (
                      <div className="text-center space-y-4 opacity-20">
                        <User size={64} className="mx-auto" />
                        <p className="text-sm font-medium">Adicione um colaborador para ver o preview.</p>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-1">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Colaborador Exemplo</p>
                      <p className="text-sm font-semibold text-white truncate">{employees[0]?.name || 'Nome do Colaborador'}</p>
                    </div>
                    <div className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-1">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Cargo Exemplo</p>
                      <p className="text-sm font-semibold text-white truncate">{employees[0]?.role || 'Cargo Corporativo'}</p>
                    </div>
                    <div className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-1">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Estilo Ativo</p>
                      <p className="text-sm font-semibold text-[#c5a059] truncate">{design.style}</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Tab: Manage */}
          {activeTab === 'manage' && (
            <motion.div
              key="manage"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Gerenciamento de Materiais</h2>
                  <p className="text-slate-500 text-sm">Visualize, edite e baixe as assinaturas geradas.</p>
                </div>
                {generated.length > 0 && (
                  <button 
                    onClick={downloadAllZip}
                    className="flex items-center gap-2 px-6 py-3 bg-[#c5a059] hover:bg-[#c5a059]/90 text-white rounded-xl transition-all font-bold shadow-lg shadow-[#c5a059]/20"
                  >
                    <Download size={18} />
                    Baixar Tudo (.ZIP)
                  </button>
                )}
              </div>

              {generated.length === 0 ? (
                <div className="bg-[#121216] border border-white/5 rounded-2xl p-20 text-center">
                  <div className="flex flex-col items-center gap-4 opacity-30">
                    <Archive size={64} />
                    <div className="space-y-1">
                      <p className="text-lg font-bold">Nenhum material gerado.</p>
                      <p className="text-sm">Vá para a aba Design e clique em "Gerar Assinaturas".</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {generated.map((sig) => (
                    <motion.div
                      layout
                      key={sig.id}
                      className="bg-[#121216] border border-white/5 rounded-2xl overflow-hidden group hover:border-[#c5a059]/30 transition-all"
                    >
                      <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-[#004a8e]/20 flex items-center justify-center text-[#004a8e]">
                            <FileText size={16} />
                          </div>
                          <span className="text-sm font-bold text-white truncate max-w-[150px]">{sig.employeeName}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button 
                            onClick={() => copyToClipboard(sig.html, sig.id)}
                            className="p-2 text-slate-500 hover:text-white transition-colors"
                            title="Copiar HTML"
                          >
                            {copySuccess === sig.id ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
                          </button>
                          <button 
                            onClick={() => handleDeleteGenerated(sig.id)}
                            className="p-2 text-slate-500 hover:text-red-500 transition-colors"
                            title="Deletar"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      
                      <div className="p-6 bg-black/20 flex items-center justify-center min-h-[180px]">
                        <div className="scale-[0.6] origin-center">
                          <div dangerouslySetInnerHTML={{ __html: sig.html }} />
                        </div>
                      </div>

                      <div className="p-4 bg-white/5 flex items-center gap-2">
                        <button 
                          onClick={() => downloadHtml(sig)}
                          className="flex-1 flex items-center justify-center gap-2 py-2 bg-[#004a8e] hover:bg-[#004a8e]/80 text-white text-xs font-bold rounded-lg transition-all"
                        >
                          <Download size={14} />
                          HTML
                        </button>
                        <button 
                          className="flex-1 flex items-center justify-center gap-2 py-2 bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold rounded-lg transition-all border border-white/10"
                          onClick={() => {
                            // Simple preview modal logic could go here
                            const win = window.open("", "_blank");
                            win?.document.write(sig.html);
                            win?.document.close();
                          }}
                        >
                          <Eye size={14} />
                          Preview
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-10 border-t border-white/5">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-[#c5a059] rounded flex items-center justify-center">
              <Check size={14} className="text-white" />
            </div>
            <span className="text-xs font-bold tracking-widest text-slate-500 uppercase">Signature Studio Pro v1.0</span>
          </div>
          <div className="flex items-center gap-8">
            <a href="#" className="text-xs font-medium text-slate-500 hover:text-[#c5a059] transition-colors">Documentação</a>
            <a href="#" className="text-xs font-medium text-slate-500 hover:text-[#c5a059] transition-colors">Suporte</a>
            <a href="#" className="text-xs font-medium text-slate-500 hover:text-[#c5a059] transition-colors">Privacidade</a>
          </div>
          <p className="text-xs text-slate-600">© 2024 Signature Studio Pro. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
