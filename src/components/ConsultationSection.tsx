import { useEffect, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Copy, ExternalLink } from 'lucide-react';
import type { Language } from '../data/siteConfig';
import type { SiteCopy } from '../data/translations';
import {
  INITIAL_CONSULTATION_FORM,
  buildConsultationWhatsAppMessage,
  buildWhatsAppUrl,
  validateConsultationForm,
  type ConsultationFormData,
  type ConsultationValidationErrors,
} from '../utils/consultation';
import { WhatsAppIcon } from './SocialIcons';

interface ConsultationSectionProps {
  lang: Language;
  copy: SiteCopy['consultation'];
  prefilledService?: string;
  prefilledNote?: string;
}

export function ConsultationSection({
  lang,
  copy,
  prefilledService,
  prefilledNote,
}: ConsultationSectionProps) {
  const [formData, setFormData] = useState<ConsultationFormData>(
    INITIAL_CONSULTATION_FORM
  );
  const [errors, setErrors] = useState<ConsultationValidationErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [submittedPayload, setSubmittedPayload] = useState<{
    message: string;
    whatsappUrl: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (prefilledService || prefilledNote) {
      setSubmittedPayload(null);
      setFormData((prev) => ({
        ...prev,
        serviceType: prefilledService || prev.serviceType,
        description: prefilledNote ? prefilledNote : prev.description,
      }));
    }
  }, [prefilledService, prefilledNote]);

  const handleFieldChange = <K extends keyof ConsultationFormData>(
    key: K,
    value: ConsultationFormData[K]
  ) => {
    const nextData = { ...formData, [key]: value };
    setFormData(nextData);
    if (hasAttemptedSubmit) {
      setErrors(validateConsultationForm(nextData, lang));
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasAttemptedSubmit(true);
    const validationErrors = validateConsultationForm(formData, lang);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const message = buildConsultationWhatsAppMessage(formData, lang, {
      projectTypes: copy.projectTypes,
      serviceTypes: copy.serviceTypes,
      preferredContacts: copy.preferredContacts,
    });

    const whatsappUrl = buildWhatsAppUrl(message);
    setSubmittedPayload({ message, whatsappUrl });
  };

  const handleCopy = async () => {
    if (!submittedPayload) return;
    try {
      await navigator.clipboard.writeText(submittedPayload.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <section
      id="consultation"
      className="zawaya-cv-section py-24 lg:py-32 bg-[#EAE4D9]/55 border-b border-[#202A29]/8 text-[#292B29]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Editorial Lead Column */}
          <div className="lg:col-span-5">
            <p className="text-xs sm:text-sm font-medium text-[#B49A72] mb-3 tracking-wide">
              {copy.eyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#202A29] leading-[1.25] mb-5">
              {copy.heading}
            </h2>
            <p className="text-base leading-[1.85] text-[#292B29]/80 mb-8">
              {copy.lead}
            </p>

            <div className="p-6 bg-white border border-[#202A29]/10 rounded-sm">
              <div className="w-10 h-[2px] bg-[#B49A72] mb-4" aria-hidden="true" />
              <p className="text-sm leading-[1.85] text-[#85847E]">
                {copy.note}
              </p>
            </div>
          </div>

          {/* Interactive Form / Ready-to-Send Confirmation Card */}
          <div className="lg:col-span-7 bg-white border border-[#202A29]/12 rounded-sm p-7 sm:p-10">
            {submittedPayload ? (
              <div data-testid="consultation-success" className="space-y-6">
                <div className="flex items-start gap-3.5 pb-6 border-b border-[#202A29]/10">
                  <CheckCircle2
                    className="w-6 h-6 text-[#202A29] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-xl font-semibold text-[#202A29] mb-1.5">
                      {copy.successTitle}
                    </h3>
                    <p className="text-sm text-[#85847E] leading-relaxed">
                      {copy.successBody}
                    </p>
                  </div>
                </div>

                <div className="p-5 bg-[#F8F7F3] border border-[#202A29]/10 rounded-sm">
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-[1.9] text-[#292B29]">
                    {submittedPayload.message}
                  </pre>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={submittedPayload.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold bg-[#202A29] text-[#F8F7F3] hover:bg-[#2c3a38] rounded-sm transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4 text-[#B49A72]" />
                    <span>{copy.openWhatsAppCta}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium bg-[#F8F7F3] border border-[#202A29]/15 text-[#202A29] hover:border-[#B49A72] rounded-sm transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-[#202A29]" aria-hidden="true" />
                        <span>{copy.copiedLabel}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>{copy.copySummaryCta}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSubmittedPayload(null)}
                    className="px-4 py-3.5 text-sm font-medium text-[#85847E] hover:text-[#202A29] transition-colors cursor-pointer"
                  >
                    {copy.editRequestCta}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {hasAttemptedSubmit && hasErrors && (
                  <div
                    role="alert"
                    className="flex items-center gap-3 p-4 bg-[#FEF2F2] border border-[#DC2626]/25 text-[#991B1B] text-sm rounded-sm"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{copy.formErrorBanner}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="consult-name"
                      className="block text-sm font-medium text-[#202A29] mb-2"
                    >
                      {copy.fields.name} <span className="text-[#B49A72]">*</span>
                    </label>
                    <input
                      id="consult-name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      placeholder={copy.fields.namePlaceholder}
                      aria-invalid={Boolean(errors.name)}
                      className={`w-full bg-[#F8F7F3] border rounded-sm px-4 py-3 text-sm text-[#292B29] placeholder:text-[#85847E] focus:outline-none focus:bg-white transition-colors ${
                        errors.name
                          ? 'border-[#DC2626]'
                          : 'border-[#202A29]/15 focus:border-[#202A29]'
                      }`}
                    />
                    {errors.name && (
                      <p className="mt-1.5 text-xs text-[#991B1B] flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.name}</span>
                      </p>
                    )}
                  </div>

                  {/* Phone Number */}
                  <div>
                    <label
                      htmlFor="consult-phone"
                      className="block text-sm font-medium text-[#202A29] mb-2"
                    >
                      {copy.fields.phone} <span className="text-[#B49A72]">*</span>
                    </label>
                    <input
                      id="consult-phone"
                      name="phone"
                      type="tel"
                      dir="ltr"
                      required
                      value={formData.phone}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                      placeholder={copy.fields.phonePlaceholder}
                      aria-invalid={Boolean(errors.phone)}
                      className={`w-full bg-[#F8F7F3] border rounded-sm px-4 py-3 text-sm text-[#292B29] placeholder:text-[#85847E] text-start focus:outline-none focus:bg-white transition-colors ${
                        errors.phone
                          ? 'border-[#DC2626]'
                          : 'border-[#202A29]/15 focus:border-[#202A29]'
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1.5 text-xs text-[#991B1B] flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.phone}</span>
                      </p>
                    )}
                  </div>

                  {/* Project Type */}
                  <div>
                    <label
                      htmlFor="consult-project-type"
                      className="block text-sm font-medium text-[#202A29] mb-2"
                    >
                      {copy.fields.projectType}{' '}
                      <span className="text-[#B49A72]">*</span>
                    </label>
                    <select
                      id="consult-project-type"
                      name="projectType"
                      required
                      value={formData.projectType}
                      onChange={(e) =>
                        handleFieldChange('projectType', e.target.value)
                      }
                      aria-invalid={Boolean(errors.projectType)}
                      className={`w-full bg-[#F8F7F3] border rounded-sm px-4 py-3 text-sm text-[#292B29] focus:outline-none focus:bg-white transition-colors ${
                        errors.projectType
                          ? 'border-[#DC2626]'
                          : 'border-[#202A29]/15 focus:border-[#202A29]'
                      }`}
                    >
                      <option value="">{copy.fields.projectTypePlaceholder}</option>
                      {Object.entries(copy.projectTypes).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                    {errors.projectType && (
                      <p className="mt-1.5 text-xs text-[#991B1B] flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.projectType}</span>
                      </p>
                    )}
                  </div>

                  {/* Service Type */}
                  <div>
                    <label
                      htmlFor="consult-service-type"
                      className="block text-sm font-medium text-[#202A29] mb-2"
                    >
                      {copy.fields.serviceType}{' '}
                      <span className="text-[#B49A72]">*</span>
                    </label>
                    <select
                      id="consult-service-type"
                      name="serviceType"
                      required
                      value={formData.serviceType}
                      onChange={(e) =>
                        handleFieldChange('serviceType', e.target.value)
                      }
                      aria-invalid={Boolean(errors.serviceType)}
                      className={`w-full bg-[#F8F7F3] border rounded-sm px-4 py-3 text-sm text-[#292B29] focus:outline-none focus:bg-white transition-colors ${
                        errors.serviceType
                          ? 'border-[#DC2626]'
                          : 'border-[#202A29]/15 focus:border-[#202A29]'
                      }`}
                    >
                      <option value="">{copy.fields.serviceTypePlaceholder}</option>
                      {Object.entries(copy.serviceTypes).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                    {errors.serviceType && (
                      <p className="mt-1.5 text-xs text-[#991B1B] flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.serviceType}</span>
                      </p>
                    )}
                  </div>

                  {/* City */}
                  <div>
                    <label
                      htmlFor="consult-city"
                      className="block text-sm font-medium text-[#202A29] mb-2"
                    >
                      {copy.fields.city} <span className="text-[#B49A72]">*</span>
                    </label>
                    <input
                      id="consult-city"
                      name="city"
                      type="text"
                      required
                      value={formData.city}
                      onChange={(e) => handleFieldChange('city', e.target.value)}
                      placeholder={copy.fields.cityPlaceholder}
                      aria-invalid={Boolean(errors.city)}
                      className={`w-full bg-[#F8F7F3] border rounded-sm px-4 py-3 text-sm text-[#292B29] placeholder:text-[#85847E] focus:outline-none focus:bg-white transition-colors ${
                        errors.city
                          ? 'border-[#DC2626]'
                          : 'border-[#202A29]/15 focus:border-[#202A29]'
                      }`}
                    />
                    {errors.city && (
                      <p className="mt-1.5 text-xs text-[#991B1B] flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.city}</span>
                      </p>
                    )}
                  </div>

                  {/* Approximate Area (Optional) */}
                  <div>
                    <label
                      htmlFor="consult-area"
                      className="block text-sm font-medium text-[#202A29] mb-2"
                    >
                      {copy.fields.area}
                    </label>
                    <input
                      id="consult-area"
                      name="area"
                      type="text"
                      value={formData.area}
                      onChange={(e) => handleFieldChange('area', e.target.value)}
                      placeholder={copy.fields.areaPlaceholder}
                      className="w-full bg-[#F8F7F3] border border-[#202A29]/15 focus:border-[#202A29] rounded-sm px-4 py-3 text-sm text-[#292B29] placeholder:text-[#85847E] focus:outline-none focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                {/* Preferred Contact Method */}
                <fieldset>
                  <legend className="block text-sm font-medium text-[#202A29] mb-2.5">
                    {copy.fields.preferredContact}
                  </legend>
                  <div className="grid grid-cols-3 gap-3">
                    {(['whatsapp', 'call', 'email'] as const).map((method) => {
                      const active = formData.preferredContact === method;
                      return (
                        <label
                          key={method}
                          className={`flex items-center justify-center py-2.5 px-3 text-xs sm:text-sm font-medium rounded-sm border cursor-pointer transition-colors text-center ${
                            active
                              ? 'bg-[#202A29] text-[#F8F7F3] border-[#202A29]'
                              : 'bg-[#F8F7F3] text-[#292B29] border-[#202A29]/15 hover:border-[#B49A72]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="preferredContact"
                            value={method}
                            checked={active}
                            onChange={() =>
                              handleFieldChange('preferredContact', method)
                            }
                            className="sr-only"
                          />
                          <span>{copy.preferredContacts[method]}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Description */}
                <div>
                  <label
                    htmlFor="consult-description"
                    className="block text-sm font-medium text-[#202A29] mb-2"
                  >
                    {copy.fields.description}{' '}
                    <span className="text-[#B49A72]">*</span>
                  </label>
                  <textarea
                    id="consult-description"
                    name="description"
                    rows={4}
                    required
                    value={formData.description}
                    onChange={(e) =>
                      handleFieldChange('description', e.target.value)
                    }
                    placeholder={copy.fields.descriptionPlaceholder}
                    aria-invalid={Boolean(errors.description)}
                    className={`w-full bg-[#F8F7F3] border rounded-sm px-4 py-3 text-sm text-[#292B29] placeholder:text-[#85847E] focus:outline-none focus:bg-white transition-colors resize-y ${
                      errors.description
                        ? 'border-[#DC2626]'
                        : 'border-[#202A29]/15 focus:border-[#202A29]'
                    }`}
                  />
                  {errors.description && (
                    <p className="mt-1.5 text-xs text-[#991B1B] flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.description}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 text-sm sm:text-base font-medium bg-[#202A29] text-[#F8F7F3] hover:bg-[#2c3a38] rounded-sm transition-colors cursor-pointer"
                >
                  <WhatsAppIcon className="w-4 h-4 text-[#B49A72]" />
                  <span>{copy.submitCta}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
