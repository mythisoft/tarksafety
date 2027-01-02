import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Award, Edit2, Plus, Save, Trash2 } from 'lucide-react';
import { apiRequest } from '../../services/api';
import ImageUploadField from '../ImageUploadField';

export default function AboutManagement({ aboutData, onRefresh, onToast }) {
  const [form, setForm] = useState({
    heroTitle: aboutData?.heroTitle || '',
    heroSubtitle: aboutData?.heroSubtitle || '',
    heroImage: aboutData?.heroImage || '',
    storyTitle: aboutData?.storyTitle || '',
    storyImage: aboutData?.storyImage || '',
    storyParagraph1: aboutData?.storyParagraph1 || '',
    storyParagraph2: aboutData?.storyParagraph2 || '',
    missionTitle: aboutData?.missionTitle || 'Our Mission',
    mission: aboutData?.mission || '',
    visionTitle: aboutData?.visionTitle || 'Our Vision',
    vision: aboutData?.vision || '',
    valuesTitle: aboutData?.valuesTitle || 'Our Values',
    values: Array.isArray(aboutData?.values) ? aboutData.values : [],
    whyChooseTitle: aboutData?.whyChooseTitle || '',
    whyChooseDescription: aboutData?.whyChooseDescription || '',
    whyChooseButtonText: aboutData?.whyChooseButtonText || '',
    whyChooseButtonLink: aboutData?.whyChooseButtonLink || '/catalogue',
    whyChooseCards: Array.isArray(aboutData?.whyChooseCards) ? aboutData.whyChooseCards : [],
    industriesTitle: aboutData?.industriesTitle || 'Our Industries',
    industries: Array.isArray(aboutData?.industries) ? aboutData.industries : [],
    standardsTitle: aboutData?.standardsTitle || 'Quality & Safety Standards',
    standardsEmptyTitle: aboutData?.standardsEmptyTitle || '',
    standardsEmptyDescription: aboutData?.standardsEmptyDescription || '',
    certifications: Array.isArray(aboutData?.certifications) ? aboutData.certifications : [],
    ctaTitle: aboutData?.ctaTitle || '',
    ctaSubtitle: aboutData?.ctaSubtitle || '',
    ctaPrimaryText: aboutData?.ctaPrimaryText || '',
    ctaPrimaryLink: aboutData?.ctaPrimaryLink || '/contact',
    ctaSecondaryText: aboutData?.ctaSecondaryText || '',
    ctaSecondaryLink: aboutData?.ctaSecondaryLink || '/catalogue',
  });

  useEffect(() => {
    if (!aboutData) return;
    setForm({
      heroTitle: aboutData.heroTitle || '',
      heroSubtitle: aboutData.heroSubtitle || '',
      heroImage: aboutData.heroImage || '',
      storyTitle: aboutData.storyTitle || '',
      storyImage: aboutData.storyImage || '',
      storyParagraph1: aboutData.storyParagraph1 || '',
      storyParagraph2: aboutData.storyParagraph2 || '',
      missionTitle: aboutData.missionTitle || 'Our Mission',
      mission: aboutData.mission || '',
      visionTitle: aboutData.visionTitle || 'Our Vision',
      vision: aboutData.vision || '',
      valuesTitle: aboutData.valuesTitle || 'Our Values',
      values: Array.isArray(aboutData.values) ? aboutData.values : [],
      whyChooseTitle: aboutData.whyChooseTitle || '',
      whyChooseDescription: aboutData.whyChooseDescription || '',
      whyChooseButtonText: aboutData.whyChooseButtonText || '',
      whyChooseButtonLink: aboutData.whyChooseButtonLink || '/catalogue',
      whyChooseCards: Array.isArray(aboutData.whyChooseCards) ? aboutData.whyChooseCards : [],
      industriesTitle: aboutData.industriesTitle || 'Our Industries',
      industries: Array.isArray(aboutData.industries) ? aboutData.industries : [],
      standardsTitle: aboutData.standardsTitle || 'Quality & Safety Standards',
      standardsEmptyTitle: aboutData.standardsEmptyTitle || '',
      standardsEmptyDescription: aboutData.standardsEmptyDescription || '',
      certifications: Array.isArray(aboutData.certifications) ? aboutData.certifications : [],
      ctaTitle: aboutData.ctaTitle || '',
      ctaSubtitle: aboutData.ctaSubtitle || '',
      ctaPrimaryText: aboutData.ctaPrimaryText || '',
      ctaPrimaryLink: aboutData.ctaPrimaryLink || '/contact',
      ctaSecondaryText: aboutData.ctaSecondaryText || '',
      ctaSecondaryLink: aboutData.ctaSecondaryLink || '/catalogue',
    });
  }, [aboutData]);
  const [saving, setSaving] = useState(false);

  const [newValue, setNewValue] = useState('');
  const [newCert, setNewCert] = useState({
    name: '',
    logoUrl: '',
    description: '',
    reference: '',
  });
  const [editingIndustryIdx, setEditingIndustryIdx] = useState(null);
  const [newIndustry, setNewIndustry] = useState({
    name: '',
    image: '',
    tagline: '',
    description: '',
    recommendedGearText: '',
    keyRisksText: '',
  });

  const persistIndustries = async (nextIndustries, successMessage) => {
    const nextForm = { ...form, industries: nextIndustries };
    setForm(nextForm);
    setSaving(true);
    try {
      await apiRequest('/about', {
        method: 'PUT',
        body: JSON.stringify(nextForm),
      });
      onToast(successMessage);
      await onRefresh();
    } catch (err) {
      onToast(err.message || 'Failed to save industries');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/about', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      onToast('About Us content saved');
      await onRefresh();
    } catch (err) {
      onToast(err.message || 'Failed to save About Us content');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#063D20]">
            About Us Page Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage company story, mission, vision, values, industries, and verified certifications
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#063D20] hover:bg-[#0B5D32] disabled:opacity-60 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-sm"
        >
          <Save className="w-4 h-4 text-[#FFD500]" />
          <span>{saving ? 'Saving...' : 'Save All About Changes'}</span>
        </button>
      </div>

      {/* Hero & Story */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <h3 className="text-base font-extrabold text-[#063D20]">Hero &amp; Story Images</h3>
          <input
            type="text"
            placeholder="Hero Title"
            value={form.heroTitle}
            onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="text"
            placeholder="Hero Subtitle"
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <ImageUploadField
            label="About Hero Background Image"
            value={form.heroImage}
            maxWidth={1600}
            onChange={(img) => setForm({ ...form, heroImage: img })}
          />
          <ImageUploadField
            label="Our Story Left Image"
            value={form.storyImage}
            maxWidth={1200}
            onChange={(img) => setForm({ ...form, storyImage: img })}
          />
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <h3 className="text-base font-extrabold text-[#063D20]">Story, Mission &amp; Vision</h3>
          <textarea
            rows={3}
            placeholder="Story Paragraph 1"
            value={form.storyParagraph1}
            onChange={(e) => setForm({ ...form, storyParagraph1: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <textarea
            rows={3}
            placeholder="Story Paragraph 2"
            value={form.storyParagraph2}
            onChange={(e) => setForm({ ...form, storyParagraph2: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <textarea
            rows={2}
            placeholder="Our Mission"
            value={form.mission}
            onChange={(e) => setForm({ ...form, mission: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <textarea
            rows={2}
            placeholder="Our Vision"
            value={form.vision}
            onChange={(e) => setForm({ ...form, vision: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>
      </div>

      {/* Company Values */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
        <h3 className="text-base font-extrabold text-[#063D20]">Company Values</h3>
        <div className="flex flex-wrap gap-2">
          {form.values.map((val, idx) => (
            <span
              key={`${val}-${idx}`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E9F5E9] text-[#063D20] text-xs font-bold"
            >
              <span>{val}</span>
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, values: form.values.filter((_, i) => i !== idx) })
                }
                className="text-red-600 hover:text-red-800"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2 max-w-md">
          <input
            type="text"
            placeholder="Add value (e.g. Sustainability)"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <button
            type="button"
            onClick={() => {
              if (!newValue.trim()) return;
              setForm({ ...form, values: [...form.values, newValue.trim()] });
              setNewValue('');
            }}
            className="px-4 py-2 rounded-xl bg-[#063D20] text-white text-xs font-bold"
          >
            Add Value
          </button>
        </div>
      </div>

      {/* Verified Certifications & Standards */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-[#179642]" />
          <h3 className="text-base font-extrabold text-[#063D20]">
            Verified Certifications &amp; Standards
          </h3>
        </div>
        <p className="text-xs text-slate-500">
          Only verified certifications added here are displayed on the public About Us page.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#F0F8F0]/50 border border-slate-200 space-y-3">
            <input
              type="text"
              placeholder="Certification Name (e.g. ISO 9001:2015)"
              value={newCert.name}
              onChange={(e) => setNewCert({ ...newCert, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            />
            <ImageUploadField
              label="Certification Logo"
              value={newCert.logoUrl}
              maxWidth={500}
              placeholder="Logo URL (optional)"
              onChange={(img) => setNewCert({ ...newCert, logoUrl: img })}
            />
            <input
              type="text"
              placeholder="Description"
              value={newCert.description}
              onChange={(e) => setNewCert({ ...newCert, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            />
            <input
              type="text"
              placeholder="Validity / Reference Number (optional)"
              value={newCert.reference}
              onChange={(e) => setNewCert({ ...newCert, reference: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            />
            <button
              type="button"
              onClick={() => {
                if (!newCert.name.trim()) return;
                setForm({
                  ...form,
                  certifications: [...form.certifications, { ...newCert }],
                });
                setNewCert({ name: '', logoUrl: '', description: '', reference: '' });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#063D20] text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Verified Certification
            </button>
          </div>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl p-4">
            {form.certifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No verified certifications added yet.
              </div>
            ) : (
              form.certifications.map((c, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-[#063D20]">{c.name}</div>
                    <div className="text-xs text-slate-500">
                      {c.description} {c.reference ? `• Ref: ${c.reference}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        certifications: form.certifications.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1.5 rounded-lg bg-red-50 text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Why Choose, Section Headings & Bottom CTA */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-5">
        <h3 className="text-base font-extrabold text-[#063D20]">
          About Page Sections &amp; Bottom CTA
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Mission Card Title"
            value={form.missionTitle}
            onChange={(e) => setForm({ ...form, missionTitle: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="text"
            placeholder="Vision Card Title"
            value={form.visionTitle}
            onChange={(e) => setForm({ ...form, visionTitle: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="text"
            placeholder="Values Card Title"
            value={form.valuesTitle}
            onChange={(e) => setForm({ ...form, valuesTitle: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <div className="p-4 rounded-xl bg-[#F8FBF8] border border-slate-200 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#063D20] uppercase">
              Why Choose Section
            </span>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  whyChooseCards: [
                    ...form.whyChooseCards,
                    { icon: 'ShieldCheck', title: '', sub: '' },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-bold bg-[#063D20] text-white px-3 py-1.5 rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" /> Add Benefit Card
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Why Choose Heading"
              value={form.whyChooseTitle}
              onChange={(e) => setForm({ ...form, whyChooseTitle: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            />
            <input
              type="text"
              placeholder="Button Text (e.g. Explore Our Benefits)"
              value={form.whyChooseButtonText}
              onChange={(e) => setForm({ ...form, whyChooseButtonText: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Why Choose Description"
            value={form.whyChooseDescription}
            onChange={(e) => setForm({ ...form, whyChooseDescription: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
          />
          {form.whyChooseCards.map((card, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white p-2.5 rounded-xl border border-slate-200">
              <input
                type="text"
                placeholder="Icon (e.g. ShieldCheck, HardHat, Award, Leaf)"
                value={card.icon || ''}
                onChange={(e) => {
                  const next = [...form.whyChooseCards];
                  next[idx] = { ...next[idx], icon: e.target.value };
                  setForm({ ...form, whyChooseCards: next });
                }}
                className="sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
              />
              <input
                type="text"
                placeholder="Card Title"
                value={card.title || ''}
                onChange={(e) => {
                  const next = [...form.whyChooseCards];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setForm({ ...form, whyChooseCards: next });
                }}
                className="sm:col-span-4 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
              />
              <input
                type="text"
                placeholder="Card Subtitle"
                value={card.sub || ''}
                onChange={(e) => {
                  const next = [...form.whyChooseCards];
                  next[idx] = { ...next[idx], sub: e.target.value };
                  setForm({ ...form, whyChooseCards: next });
                }}
                className="sm:col-span-4 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    whyChooseCards: form.whyChooseCards.filter((_, i) => i !== idx),
                  })
                }
                className="sm:col-span-1 p-1.5 rounded-lg bg-red-50 text-red-600 justify-self-end"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Industries Section Heading"
            value={form.industriesTitle}
            onChange={(e) => setForm({ ...form, industriesTitle: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="text"
            placeholder="Standards Section Heading"
            value={form.standardsTitle}
            onChange={(e) => setForm({ ...form, standardsTitle: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="text"
            placeholder="Standards Fallback Title (when 0 certifications)"
            value={form.standardsEmptyTitle}
            onChange={(e) => setForm({ ...form, standardsEmptyTitle: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="text"
            placeholder="Standards Fallback Description"
            value={form.standardsEmptyDescription}
            onChange={(e) => setForm({ ...form, standardsEmptyDescription: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <div className="p-4 rounded-xl bg-[#F8FBF8] border border-slate-200 space-y-3">
          <span className="block text-xs font-extrabold text-[#063D20] uppercase">
            Bottom CTA Banner
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="CTA Heading"
              value={form.ctaTitle}
              onChange={(e) => setForm({ ...form, ctaTitle: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            />
            <input
              type="text"
              placeholder="CTA Subtitle"
              value={form.ctaSubtitle}
              onChange={(e) => setForm({ ...form, ctaSubtitle: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            />
            <input
              type="text"
              placeholder="Primary Button Text (e.g. Contact Us)"
              value={form.ctaPrimaryText}
              onChange={(e) => setForm({ ...form, ctaPrimaryText: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            />
            <input
              type="text"
              placeholder="Secondary Button Text (e.g. Browse Catalogue)"
              value={form.ctaSecondaryText}
              onChange={(e) => setForm({ ...form, ctaSecondaryText: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            />
          </div>
        </div>
      </div>

      {/* Industry Cards */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-[#063D20]">
              Industries We Serve (Homepage &amp; About Page)
            </h3>
            <p className="text-xs text-slate-500">
              Reorder with the position dropdown or arrows, edit cards, then click{' '}
              <strong>Save Industry Order</strong> to update the homepage.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 bg-[#063D20] hover:bg-[#0B5D32] disabled:opacity-60 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs"
          >
            <Save className="w-3.5 h-3.5 text-[#FFD500]" />
            <span>{saving ? 'Saving...' : 'Save Industry Order'}</span>
          </button>
        </div>

        <div className="rounded-2xl bg-[#F0F8F0]/60 border border-[#063D20]/10 p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Industry Name *"
              value={newIndustry.name}
              onChange={(e) => setNewIndustry({ ...newIndustry, name: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            />
            <input
              type="text"
              placeholder="Tagline (e.g. Site & Structural Safety)"
              value={newIndustry.tagline}
              onChange={(e) => setNewIndustry({ ...newIndustry, tagline: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            />
          </div>

          <ImageUploadField
            label="Industry Card Image"
            value={newIndustry.image}
            maxWidth={900}
            placeholder="https://res.cloudinary.com/..."
            onChange={(img) => setNewIndustry({ ...newIndustry, image: img })}
          />

          <textarea
            rows={2}
            placeholder="Industry Safety Overview / Description (shown when visitor clicks card)"
            value={newIndustry.description}
            onChange={(e) => setNewIndustry({ ...newIndustry, description: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Recommended PPE (comma-separated, e.g. Helmets, Gloves, Goggles)"
              value={newIndustry.recommendedGearText}
              onChange={(e) =>
                setNewIndustry({ ...newIndustry, recommendedGearText: e.target.value })
              }
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            />
            <input
              type="text"
              placeholder="Key Focus / Hazards (comma-separated, e.g. Impact, Dust, Height)"
              value={newIndustry.keyRisksText}
              onChange={(e) => setNewIndustry({ ...newIndustry, keyRisksText: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (!newIndustry.name.trim()) return;
                const entry = {
                  name: newIndustry.name.trim(),
                  image: newIndustry.image.trim() || '',
                  tagline: newIndustry.tagline.trim(),
                  description: newIndustry.description.trim(),
                  recommendedGear: newIndustry.recommendedGearText
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                  keyRisks: newIndustry.keyRisksText
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                };

                if (editingIndustryIdx !== null) {
                  const next = form.industries.map((item, i) =>
                    i === editingIndustryIdx ? { ...item, ...entry } : item
                  );
                  setEditingIndustryIdx(null);
                  persistIndustries(next, 'Industry updated and saved');
                } else {
                  const next = [...form.industries, entry];
                  persistIndustries(next, 'Industry added and saved');
                }

                setNewIndustry({
                  name: '',
                  image: '',
                  tagline: '',
                  description: '',
                  recommendedGearText: '',
                  keyRisksText: '',
                });
              }}
              className="px-5 py-2 rounded-xl bg-[#063D20] hover:bg-[#0B5D32] text-white text-xs font-bold"
            >
              {editingIndustryIdx !== null ? 'Update Industry Card' : '+ Add Industry Card'}
            </button>
            {editingIndustryIdx !== null && (
              <button
                type="button"
                onClick={() => {
                  setEditingIndustryIdx(null);
                  setNewIndustry({
                    name: '',
                    image: '',
                    tagline: '',
                    description: '',
                    recommendedGearText: '',
                    keyRisksText: '',
                  });
                }}
                className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {form.industries.map((ind, idx) => (
            <div
              key={`${ind.name}-${idx}`}
              className="rounded-xl border border-slate-200 p-3 flex items-start gap-3 bg-white"
            >
              <img
                src={ind.image || ''}
                alt={ind.name}
                className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-xs font-extrabold text-[#063D20] truncate">{ind.name}</div>
                {ind.tagline && (
                  <div className="text-[11px] text-[#0B5D32] font-semibold truncate">
                    {ind.tagline}
                  </div>
                )}
                {ind.description && (
                  <p className="text-[11px] text-slate-500 line-clamp-2">{ind.description}</p>
                )}
                <div className="flex flex-wrap items-center gap-1 pt-1">
                  <select
                    aria-label={`Display order for ${ind.name}`}
                    value={idx}
                    onChange={(e) => {
                      const targetIdx = Number(e.target.value);
                      if (Number.isNaN(targetIdx) || targetIdx === idx) return;
                      const copy = [...form.industries];
                      const [moved] = copy.splice(idx, 1);
                      copy.splice(targetIdx, 0, moved);
                      setForm({ ...form, industries: copy });
                    }}
                    className="px-1.5 py-0.5 rounded border border-slate-300 bg-[#F8FBF8] text-[11px] font-bold text-[#063D20]"
                    title="Change Display Order"
                  >
                    {form.industries.map((_, orderIdx) => (
                      <option key={orderIdx} value={orderIdx}>
                        #{orderIdx + 1}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      const copy = [...form.industries];
                      const [moved] = copy.splice(idx, 1);
                      copy.splice(idx - 1, 0, moved);
                      setForm({ ...form, industries: copy });
                    }}
                    className="p-1 rounded border border-slate-200 hover:bg-[#F0F8F0] disabled:opacity-35"
                    title="Move Up"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === form.industries.length - 1}
                    onClick={() => {
                      const copy = [...form.industries];
                      const [moved] = copy.splice(idx, 1);
                      copy.splice(idx + 1, 0, moved);
                      setForm({ ...form, industries: copy });
                    }}
                    className="p-1 rounded border border-slate-200 hover:bg-[#F0F8F0] disabled:opacity-35"
                    title="Move Down"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingIndustryIdx(idx);
                      setNewIndustry({
                        name: ind.name || '',
                        image: ind.image || '',
                        tagline: ind.tagline || '',
                        description: ind.description || '',
                        recommendedGearText: Array.isArray(ind.recommendedGear)
                          ? ind.recommendedGear.join(', ')
                          : '',
                        keyRisksText: Array.isArray(ind.keyRisks) ? ind.keyRisks.join(', ') : '',
                      });
                    }}
                    className="p-1 rounded border border-slate-200 hover:bg-[#FFD500]/40 text-[#063D20]"
                    title="Edit Industry"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = form.industries.filter((_, i) => i !== idx);
                      persistIndustries(next, 'Industry deleted');
                    }}
                    className="p-1 rounded border border-red-200 hover:bg-red-50 text-red-600"
                    title="Remove Industry"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
