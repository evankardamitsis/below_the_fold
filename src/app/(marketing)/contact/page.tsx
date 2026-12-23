'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { useReCaptcha } from '@/hooks/use-recaptcha'
import { toast } from 'sonner'
import { ENQUIRY_SERVICES } from '@/constants/enquiry'
import { trackEvent } from '@/lib/analytics'
import { CONTACT_EMAIL, CONTACT_PHONE } from '@/lib/site'

interface FormInputs {
    firstName: string
    lastName?: string
    workEmail: string
    company?: string
    service: string
    platform?: string
    country: string
    phone?: string
    description: string
    privacyPolicy: boolean
}

export default function ContactPage() {
    const { ready: recaptchaReady, execute: executeRecaptcha } = useReCaptcha()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isSent, setIsSent] = useState(false)
    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormInputs>()

    // Preselect the service when a page links here with /contact?service=<id>
    useEffect(() => {
        const id = new URLSearchParams(window.location.search).get('service')
        const service = ENQUIRY_SERVICES.find(s => s.id === id)
        if (service) setValue('service', service.label)
    }, [setValue])

    const onSubmit = async (formData: FormInputs) => {
        if (isSubmitting) return
        setIsSubmitting(true)

        try {
            if (!recaptchaReady) {
                throw new Error(`The security check has not loaded. Please refresh the page or email ${CONTACT_EMAIL}.`)
            }

            const token = await executeRecaptcha('contact_form')

            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...formData,
                    recaptchaToken: token
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to send message')
            }

            trackEvent('generate_lead', { method: 'contact_form', service: formData.service })
            setIsSent(true)
            reset()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : `Failed to send message. Please email ${CONTACT_EMAIL}.`, { duration: 10000 })
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <section className="py-24 bg-page-light">
            <div className="mx-auto max-w-[1620px] px-8">
                {/* Header */}
                <div className="mb-16">
                    <motion.h1
                        className="text-[2rem] font-bold mb-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        GET IN TOUCH
                    </motion.h1>
                    <motion.p
                        className="text-neutral-600 text-[14px] lg:text-[15px] leading-relaxed tracking-wide font-medium uppercase w-full lg:max-w-[550px]"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                    >
                        Have a project in mind, or need help with marketing or monthly support? Fill out the form or book a free call.
                    </motion.p>
                </div>

                <div className="flex flex-col lg:flex-row lg:items-start gap-16">
                {/* Contact Form */}
                {isSent ? (
                    <div role="status" className="w-full max-w-[800px] bg-neutral-100 rounded-xl p-8">
                        <h2 className="text-2xl font-bold mb-3">Thank you, your message is on its way.</h2>
                        <p className="text-[15px] text-neutral-600 leading-relaxed">
                            We&apos;ll get back to you by email. If you&apos;d rather talk it through, you can book a free call now.
                        </p>
                    </div>
                ) : (
                <motion.form
                    onSubmit={handleSubmit(onSubmit)}
                    className="w-full max-w-[800px] space-y-6"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    {/* Name Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <input
                                {...register('firstName', { required: 'First name is required' })}
                                type="text"
                                placeholder="First Name*"
                                className="w-full bg-neutral-100 px-4 h-12 rounded text-[15px] placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                            />
                            {errors.firstName && (
                                <span className="text-red-500 text-sm mt-1">{errors.firstName.message}</span>
                            )}
                        </div>
                        <div>
                            <input
                                {...register('lastName')}
                                type="text"
                                placeholder="Last Name (Optional)"
                                className="w-full bg-neutral-100 px-4 h-12 rounded text-[15px] placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                            />
                        </div>
                    </div>

                    {/* Work Email and Company */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <input
                                {...register('workEmail', {
                                    required: 'Email is required',
                                    pattern: {
                                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                        message: 'Invalid email address'
                                    }
                                })}
                                type="email"
                                placeholder="Work Email*"
                                className="w-full bg-neutral-100 px-4 h-12 rounded text-[15px] placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                            />
                            {errors.workEmail && (
                                <span className="text-red-500 text-sm mt-1">{errors.workEmail.message}</span>
                            )}
                        </div>
                        <div>
                            <input
                                {...register('company')}
                                type="text"
                                placeholder="Company Name (Optional)"
                                className="w-full bg-neutral-100 px-4 h-12 rounded text-[15px] placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                            />
                        </div>
                    </div>

                    {/* Service */}
                    <div>
                        <select
                            {...register('service', { required: 'Please choose an option' })}
                            defaultValue=""
                            aria-label="What do you need?"
                            className="w-full bg-neutral-100 px-4 h-12 rounded text-[15px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                        >
                            <option value="" disabled>What do you need?*</option>
                            {ENQUIRY_SERVICES.map(service => (
                                <option key={service.id} value={service.label}>{service.label}</option>
                            ))}
                        </select>
                        {errors.service && (
                            <span className="text-red-500 text-sm mt-1">{errors.service.message}</span>
                        )}
                    </div>

                    {/* Platform */}
                    <input
                        {...register('platform')}
                        type="text"
                        placeholder="Current website or platform (Optional)"
                        className="w-full bg-neutral-100 px-4 h-12 rounded text-[15px] placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    />

                    {/* Location and Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <input
                                {...register('country', { required: 'Country/Region is required' })}
                                type="text"
                                placeholder="Country/Region*"
                                className="w-full bg-neutral-100 px-4 h-12 rounded text-[15px] placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                            />
                            {errors.country && (
                                <span className="text-red-500 text-sm mt-1">{errors.country.message}</span>
                            )}
                        </div>
                        <div>
                            <input
                                {...register('phone')}
                                type="tel"
                                placeholder="Phone number (Optional)"
                                className="w-full bg-neutral-100 px-4 h-12 rounded text-[15px] placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                            />
                        </div>
                    </div>

                    {/* Project Description */}
                    <div>
                        <textarea
                            {...register('description', {
                                required: 'Please tell us what you need',
                                minLength: {
                                    value: 20,
                                    message: 'Please provide more details (minimum 20 characters)'
                                }
                            })}
                            placeholder="Tell us what you need*"
                            rows={6}
                            className="w-full bg-neutral-100 p-4 rounded text-[15px] placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-900 resize-none"
                        />
                        {errors.description && (
                            <span className="text-red-500 text-sm mt-1">{errors.description.message}</span>
                        )}
                    </div>

                    {/* Privacy Policy Checkbox */}
                    <div>
                        <label className="flex items-start gap-3 cursor-pointer group">
                            <input
                                type="checkbox"
                                {...register('privacyPolicy', {
                                    required: 'You must accept the privacy policy'
                                })}
                                className="mt-1 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
                            />
                            <span className="text-[13px] text-neutral-600 leading-relaxed">
                                By checking this box, you agree to be contacted by Below The Fold regarding our products and services. You also consent to allow Below The Fold to store and process the personal information submitted in this form for the purpose of contacting you. For information on how to unsubscribe, our privacy practices, and our commitment to protecting your privacy, please see our{' '}
                                <Link href="/privacy" className="text-neutral-900 hover:opacity-70 transition-opacity underline">
                                    Privacy Policy
                                </Link>
                                .
                            </span>
                        </label>
                        {errors.privacyPolicy && (
                            <span className="text-red-500 text-sm mt-1 block">{errors.privacyPolicy.message}</span>
                        )}
                    </div>

                    {/* Submit Button */}
                    <div className="flex items-center gap-4">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full sm:w-auto px-8 h-12 bg-neutral-900 text-white rounded text-[15px] font-medium hover:bg-neutral-800 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? 'SENDING...' : 'SUBMIT'}
                        </button>
                    </div>
                </motion.form>
                )}

                {/* Contact Info Card */}
                <motion.div
                    className="w-full max-w-[800px] lg:max-w-[360px] bg-neutral-100 rounded-xl p-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                >
                    <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-8">
                        {/* Email */}
                        <div>
                            <h3 className="text-[13px] font-medium text-neutral-600 uppercase mb-2">
                                Email
                            </h3>
                            <a
                                href="mailto:hello@belowthefold.gr"
                                className="text-[15px] font-medium text-neutral-900 hover:opacity-70 transition-opacity"
                            >
                                hello@belowthefold.gr
                            </a>
                        </div>

                        {/* Phone */}
                        <div>
                            <h3 className="text-[13px] font-medium text-neutral-600 uppercase mb-2">
                                Phone
                            </h3>
                            <a
                                href={CONTACT_PHONE.href}
                                className="text-[15px] font-medium text-neutral-900 hover:opacity-70 transition-opacity"
                            >
                                {CONTACT_PHONE.label}
                            </a>
                        </div>

                        {/* Book a Call */}
                        <div>
                            <h3 className="text-[13px] font-medium text-neutral-600 uppercase mb-2">
                                Free Consultation
                            </h3>
                            <a
                                href="https://calendly.com/kardamitsis-e-belowthefold/30min"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[15px] font-medium text-neutral-900 hover:opacity-70 transition-opacity inline-flex items-center gap-2 group"
                            >
                                Book a call
                                <span className="opacity-0 group-hover:opacity-100 transform translate-x-[-10px] group-hover:translate-x-0 transition-all duration-300">
                                    →
                                </span>
                            </a>
                        </div>
                    </div>
                </motion.div>
                </div>
            </div>
        </section>
    )
} 