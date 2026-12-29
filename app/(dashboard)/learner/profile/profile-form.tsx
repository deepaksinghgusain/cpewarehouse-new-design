"use client"
import countries from "i18n-iso-countries";
import { Checkbox } from '@/components/ui/checkbox'
countries.registerLocale(require("i18n-iso-countries/langs/en.json"));
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Building, Check, Eye, EyeOff, Mail, Phone, UploadCloud, X } from 'lucide-react'
import ReactCountryFlag from 'react-country-flag'
import z from "zod";
import { Form, FormField, FormItem } from '@/components/ui/form'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { imageUrl } from "@/lib/constants";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { setUser } from "@/store/reducers/user-reducer";

export const profileSchema = z.object({
    firstName: z.string().min(1, "First Name is required"),
    username: z.string().min(1, "Username is required"),
    lastName: z.string().min(1, "Last Name is required"),
    email: z.string().min(1, "Email is required"),
    password: z.string().optional(),
    phone: z.string().optional(),
    PTIN: z.string().optional(),
    CFPID: z.string().optional(),
    companyName: z.string().optional(),
    address1: z.string().optional(),
    country: z.string().optional(),
    state: z.string().optional(),
    city: z.string().optional(),
    PIN: z.string().optional(),
    newsletter1: z.boolean().refine(
    (value) => value === true,
    {
        message: "You must accept the Terms and Privacy Policy",
    }
),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

const MAX_PROFILE_IMAGE_SIZE = 1 * 1024 * 1024;

const ProfileForm = () => {
    const [mounted, setMounted] = useState(false)
    const dispatch = useDispatch();
    const currentUser = useSelector((state: RootState) => state.user.user);

    const [errorMessage, setErrorMessage] = useState('')
    const [error, setError] = useState(false)

    const [successMessage, setSuccessMessage] = useState('')
    const [success, setSuccess] = useState(false)

    const countryList = Object.entries(countries.getNames("en"));
    const [show, setShow] = useState(false)

    const [profileImage, setProfileImage] = useState("")
    const [uploadImage, setUploadImage] = useState<any>("")
    const [imagePreview, setImagePreview] = useState("/assets/params/images/img/default-user.png")

    const getUserData = async () => {
        const token = localStorage.getItem("token")

        if (!token) return;

        const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

        if (!apiBaseUrl) {
            setError(true);
            setErrorMessage("API configuration is missing. Please contact support.");
            return;
        }

        let response = await fetch(apiBaseUrl + "/api/users/me", {
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });

        let res = await response.json();

        form.reset(res)

        setProfileImage(res.profileImage?.url);
    }

    const form = useForm<ProfileFormValues>({
        resolver: zodResolver(profileSchema),
        shouldFocusError: false,
        defaultValues: {
            firstName: "",
            username: "",
            lastName: "",
            phone: "",
            email: "",
            password: "",
            PTIN: "",
            CFPID: "",
            companyName: "",
            address1: "",
            country: "",
            city: "",
            state: "",
            PIN: "",
            newsletter1: false
        },
    });


    const onSubmit: SubmitHandler<z.infer<typeof profileSchema>> = async (values: any) => {
        try {
                const token = localStorage.getItem("token")
                const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
                
                if (!apiBaseUrl) {
                    setError(true);
                    setErrorMessage("API configuration is missing. Please contact support.");
                    return;
                }

                if (!token) {
                    setError(true);
                    setErrorMessage("Your session has expired. Please log in again.");
                    return;
                }

                let formData = new FormData()

                if (typeof uploadImage === "object") {
                    if (uploadImage.size > MAX_PROFILE_IMAGE_SIZE) {
                        setError(true);
                        setErrorMessage("Image is too large. Please choose a file smaller than 1MB.");
                        return;
                    }
                    formData.append("profileImage", uploadImage)
                }

                for (const field in values) {
                    const value = values[field];
                    if (field === "newsletter1" && value === false) {
                        continue;
                    }
                    if (value !== undefined && value !== null) {
                        formData.append(field, String(value));
                    }
                }

                let response = await fetch(apiBaseUrl + "/api/profile", {
                    method: "PUT",
                    body: formData,
                    headers: {
                        "Authorization": `Bearer ${token}`
                    },
                });

                let res = await response.json();

                if (!response.ok || res?.status !== 200) {
                    throw new Error(res?.error?.message || res?.message || "Profile update failed.");
                }

                const updatedUser = {
                    ...(currentUser || {}),
                    firstName: values.firstName,
                    lastName: values.lastName,
                    username: values.username,
                    email: values.email,
                    phone: values.phone,
                    PTIN: values.PTIN,
                    CFPID: values.CFPID,
                    companyName: values.companyName,
                    address1: values.address1,
                    country: values.country,
                    city: values.city,
                    state: values.state,
                    PIN: values.PIN,
                    newsletter1: values.newsletter1,
                    profileImage: res?.data.profileImage || null,
                };

                dispatch(setUser(updatedUser));
                localStorage.setItem('userData', JSON.stringify(updatedUser));

                setSuccess(true);
                setSuccessMessage(res.msg || "Profile updated successfully.");
            } catch (err: any) {
                const message = String(err?.message || "");

                if (message.toLowerCase().includes("failed to fetch") || message.toLowerCase().includes("cors")) {
                    setError(true);
                    setErrorMessage("The server blocked this request due to CORS. Please enable Access-Control-Allow-Origin for http://localhost:3000 on the backend or call through a server proxy.");
                    return;
                }

                setError(true);
                setErrorMessage(message || "Failed to fetch. Please check your connection and try again.");
        }
    }

    useEffect(() => {
        getUserData()
        setMounted(true)
    }, [])

    if (mounted) {
        return (
            <Form {...form}>
                <form className='mt-6 space-y-4 sm:mt-10' onSubmit={form.handleSubmit(onSubmit)}>

                    <div className="w-full self-stretch pt-8 pb-12 bg-white inline-flex flex-col justify-start items-start gap-8 overflow-hidden">
                        <div className="self-stretch flex flex-col justify-start items-start gap-6">
                            <div className="self-stretch px-4 flex flex-col justify-start items-start gap-6 sm:px-6 lg:px-8">
                                <div className="self-stretch flex flex-col justify-start items-start gap-5">
                                    <div className="self-stretch inline-flex justify-start items-start gap-4 flex-wrap content-start">
                                        <div className="flex-1 inline-flex flex-col justify-start items-start gap-1">
                                            <div className="self-stretch justify-start text-gray-900 text-3xl font-semibold font-['Inter'] leading-9">Edit Profile</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="self-stretch flex flex-col justify-start items-start gap-6">
                            <div className="self-stretch px-4 flex flex-col justify-start items-start gap-6 sm:px-6 lg:px-8">
                                <div className="self-stretch flex flex-col justify-start items-start gap-5">
                                    <div className="self-stretch inline-flex justify-start items-start gap-4">
                                        <div className="flex-1 self-stretch inline-flex flex-col justify-center items-start gap-1">
                                            <div className="self-stretch justify-start text-gray-900 text-lg font-semibold font-['Inter'] leading-7">Customer information</div>
                                            <div className="self-stretch justify-start text-slate-600 text-sm font-normal font-['Inter'] leading-5 line-clamp-1">Update your photo and personal details here.</div>
                                        </div>
                                    </div>
                                    <div className="self-stretch h-px bg-gray-200" />
                                </div>
                                <div className="self-stretch flex flex-col justify-start items-stretch gap-5 lg:flex-row lg:items-start">
                                    <div className="w-16 h-16 relative ">
                                        <div className="w-16 h-16 left-0 top-0 absolute  border-[0.75px] rounded-[50%]">
                                            <img src={imagePreview ? imagePreview : imageUrl + profileImage} className="rounded-[50%] h-full w-full object-cover" />
                                        </div>
                                    </div>
                                    <div className="w-full flex-1 inline-flex flex-col justify-start items-start gap-4">
                                        <div className="self-stretch px-6 py-4 bg-white rounded-xl outline outline-1 outline-offset-[-1px] outline-gray-200 flex flex-col justify-start items-center gap-1">
                                            <div className="self-stretch flex flex-col justify-start items-center gap-3">
                                                <div className="w-10 h-10 relative bg-white rounded-lg shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)] shadow-[inset_0px_-2px_0px_0px_rgba(16,24,40,0.05)] shadow-[inset_0px_0px_0px_1px_rgba(16,24,40,0.18)] ">
                                                    <div className="w-5 h-5 left-[10px] top-[10px] absolute overflow-hidden">
                                                        <div className="w-4 h-3.5 left-[1.67px] top-[2.50px] absolute">
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="19" height="17" viewBox="0 0 19 17" fill="none">
                                                                <path d="M5.83337 11.6666L9.16671 8.33325M9.16671 8.33325L12.5 11.6666M9.16671 8.33325V15.8333M15.8334 12.2856C16.8513 11.445 17.5 10.1732 17.5 8.74992C17.5 6.21861 15.448 4.16659 12.9167 4.16659C12.7346 4.16659 12.5643 4.07158 12.4718 3.9147C11.3851 2.07062 9.37873 0.833252 7.08337 0.833252C3.63159 0.833252 0.833374 3.63147 0.833374 7.08325C0.833374 8.80501 1.52958 10.3642 2.65583 11.4945" stroke="#475467" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                            </svg>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="self-stretch flex flex-col justify-start items-center gap-1">
                                                    <label className="cursor-pointer flex flex-col items-center">
                                                        <div className="flex justify-center items-center gap-1.5 overflow-hidden">
                                                            <div className="justify-start text-indigo-600 text-sm font-semibold font-['Inter'] leading-5">Click to upload</div>
                                                        </div>
                                                        <div className="justify-start text-slate-600 text-sm font-normal font-['Inter'] leading-5">or drag and drop</div>
                                                        <div className="self-stretch text-center justify-start text-slate-600 text-xs font-normal font-['Inter'] leading-4">SVG, PNG, JPG or GIF (max. 800x400px)</div>
                                                        <input
                                                              className="hidden focus-visible:border-blue-500 border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500"
                                                            type="file"
                                                            onChange={(e) => {
                                                                const file = e.target.files?.[0];

                                                                if (!file) return;

                                                                if (file.size > MAX_PROFILE_IMAGE_SIZE) {
                                                                    setError(true);
                                                                    setErrorMessage("Image is too large. Please choose a file smaller than 1MB.");
                                                                    e.target.value = "";
                                                                    return;
                                                                }

                                                                setUploadImage(file)

                                                                const previewUrl = URL.createObjectURL(file);
                                                                setImagePreview(previewUrl);
                                                            }}
                                                        />
                                                    </label>

                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="self-stretch flex flex-col justify-start items-start gap-5">
                                    <div className="self-stretch flex flex-col justify-start items-stretch gap-8 lg:flex-row lg:items-start">
                                        <div className="flex-1 bg-white rounded-xl shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)] outline outline-1 outline-offset-[-1px] outline-gray-200 inline-flex flex-col justify-start items-start overflow-hidden">
                                            <div className="self-stretch p-6 bg-white flex flex-col justify-start items-start gap-6">
                                                <div className="self-stretch flex flex-col justify-start items-stretch gap-6 lg:flex-row lg:items-start">
                                                    <div className="flex-1 inline-flex flex-col justify-start items-start gap-1.5">
                                                        <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
                                                            <FieldGroup>
                                                                <Controller
                                                                    name="firstName"
                                                                    control={form.control}
                                                                    render={({ field, fieldState }: any) => (
                                                                        <Field data-invalid={fieldState.invalid}>
                                                                            <div className="justify-start items-start gap-0.5 inline-flex">
                                                                                <FieldLabel
                                                                                    htmlFor="firstName"
                                                                                    className="text-[#344054] text-lg font-medium leading-7"
                                                                                >
                                                                                    First name
                                                                                </FieldLabel>
                                                                                <span className="text-[#7e56d8] text-sm font-medium leading-tight">
                                                                                    *
                                                                                </span>
                                                                            </div>

                                                                            <Input
                                                                                  className="focus-visible:border-blue-500 border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500"
                                                                                {...field}
                                                                                id="firstName"
                                                                                placeholder="Enter first name"
                                                                                aria-invalid={fieldState.invalid}
                                                                            />

                                                                            {fieldState.invalid && (
                                                                                <FieldError errors={[fieldState.error]} />
                                                                            )}
                                                                        </Field>
                                                                    )}
                                                                />
                                                            </FieldGroup>
                                                        </div>
                                                    </div>
                                                    <div className="flex-1 inline-flex flex-col justify-start items-start gap-1.5">
                                                        <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
                                                            <FieldGroup>
                                                                <Controller
                                                                    name="lastName"
                                                                    control={form.control}
                                                                    render={({ field, fieldState }) => (
                                                                        <Field data-invalid={fieldState.invalid}>
                                                                            <div className="justify-start items-start gap-0.5 inline-flex">
                                                                                <FieldLabel
                                                                                    htmlFor="lastName"
                                                                                    className="text-[#344054] text-lg font-medium leading-7"
                                                                                >
                                                                                    Last name
                                                                                </FieldLabel>
                                                                                <span className="text-[#7e56d8] text-sm font-medium leading-tight">
                                                                                    *
                                                                                </span>
                                                                            </div>

                                                                            <Input
                                                                                  className="focus-visible:border-blue-500 border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500"
                                                                                {...field}
                                                                                id="lastName"
                                                                                placeholder="Enter last name"
                                                                                aria-invalid={fieldState.invalid}
                                                                            />

                                                                            {fieldState.invalid && (
                                                                                <FieldError errors={[fieldState.error]} />
                                                                            )}
                                                                        </Field>
                                                                    )}
                                                                />
                                                            </FieldGroup>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
                                                    <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
                                                        <FieldGroup>
                                                            <Controller
                                                                name="phone"
                                                                control={form.control}
                                                                render={({ field, fieldState }) => (
                                                                    <Field data-invalid={fieldState.invalid}>


                                                                        <div className="justify-start items-start gap-0.5 inline-flex">
                                                                            <FieldLabel
                                                                                htmlFor="phone"
                                                                                className="text-[#344054] text-lg font-medium leading-7"
                                                                            >
                                                                                Phone
                                                                            </FieldLabel>
                                                                            <span className="text-[#7e56d8] text-sm font-medium leading-tight">
                                                                                *
                                                                            </span>
                                                                        </div>

                                                                        <div className="relative w-full">
                                                                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                                                                            <Input
                                                                                  className="pl-10 focus-visible:border-blue-500 border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500"
                                                                                {...field}
                                                                                id="phone"
                                                                                placeholder="Enter your phone"
                                                                                
                                                                                aria-invalid={fieldState.invalid}
                                                                            />
                                                                        </div>

                                                                        {fieldState.invalid && (
                                                                            <FieldError errors={[fieldState.error]} />
                                                                        )}
                                                                    </Field>
                                                                )}
                                                            />
                                                        </FieldGroup>
                                                    </div>
                                                </div>
                                                <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
                                                    <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
                                                        <FieldGroup>
                                                            <Controller
                                                                name="email"
                                                                control={form.control}
                                                                render={({ field, fieldState }) => (
                                                                    <Field data-invalid={fieldState.invalid}>


                                                                        <div className="justify-start items-start gap-0.5 inline-flex">
                                                                            <FieldLabel
                                                                                htmlFor="email"
                                                                                className="text-[#344054] text-lg font-medium leading-7"
                                                                            >
                                                                                Email address
                                                                            </FieldLabel>
                                                                            <span className="text-[#7e56d8] text-sm font-medium leading-tight">
                                                                                *
                                                                            </span>
                                                                        </div>

                                                                        <div className="relative w-full">
                                                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                                                                            <Input
                                                                                  className="pl-10 focus-visible:border-blue-500 border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500"
                                                                                {...field}
                                                                                id="email"
                                                                                type="email"
                                                                                placeholder="Enter your email"
                                                                                
                                                                                aria-invalid={fieldState.invalid}
                                                                            />
                                                                        </div>

                                                                        {fieldState.invalid && (
                                                                            <FieldError errors={[fieldState.error]} />
                                                                        )}
                                                                    </Field>
                                                                )}
                                                            />
                                                        </FieldGroup>
                                                    </div>
                                                </div>
                                                <div className="self-stretch inline-flex justify-start items-start gap-8 flex-wrap content-start">
                                                    <FieldGroup>
                                                        <Controller
                                                            name="password"
                                                            control={form.control}
                                                            render={({ field, fieldState }) => (
                                                                <Field data-invalid={fieldState.invalid}>
                                                                    <div className="inline-flex justify-start items-start gap-0.5">
                                                                        <FieldLabel
                                                                            htmlFor="password"
                                                                            className="text-[#344054] text-lg font-medium leading-7"
                                                                        >
                                                                            Password
                                                                        </FieldLabel>
                                                                        <span className="text-[#7e56d8] text-sm font-medium leading-tight">
                                                                            *
                                                                        </span>
                                                                    </div>

                                                                    <div className="relative w-full">
                                                                        <Input
                                                                              className="pr-10 focus-visible:border-blue-500 border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500"
                                                                            {...field}
                                                                            id="password"
                                                                            type={show ? "text" : "password"}
                                                                            placeholder="Enter password"
                                                                            aria-invalid={fieldState.invalid}
                                                                        />

                                                                        <button
                                                                            type="button"
                                                                            onClick={() => setShow(!show)}
                                                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                                                        >
                                                                            {show ? (
                                                                                <EyeOff className="h-4 w-4" />
                                                                            ) : (
                                                                                <Eye className="h-4 w-4" />
                                                                            )}
                                                                        </button>
                                                                    </div>

                                                                    {fieldState.invalid && (
                                                                        <FieldError errors={[fieldState.error]} />
                                                                    )}
                                                                </Field>
                                                            )}
                                                        />
                                                    </FieldGroup>
                                                </div >
                                            </div >
                                            <div className="self-stretch pb-4 flex flex-col justify-start items-center gap-4">
                                                <div className="self-stretch h-px bg-gray-200" />
                                                <div className="self-stretch px-6 inline-flex justify-end items-center gap-4">
                                                    <Link href="/learner/password" className="flex-1 flex justify-end items-center gap-3">
                                                        <div className="px-4 py-3 bg-indigo-600 rounded-lg shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)] shadow-[inset_0px_-2px_0px_0px_rgba(16,24,40,0.05)] shadow-[inset_0px_0px_0px_1px_rgba(16,24,40,0.18)] outline outline-2 outline-offset-[-2px] outline-white/10 flex justify-center items-center gap-1.5 overflow-hidden">
                                                            <div className="px-0.5 flex justify-center items-center">
                                                                <div className="justify-start text-white text-base font-semibold font-['Inter'] leading-6">Change password</div>
                                                            </div>
                                                        </div>
                                                    </Link>
                                                </div>
                                            </div>
                                        </div >
                                    </div >
                                    <div className="self-stretch h-px bg-gray-200" />
                                    <div className="self-stretch flex flex-col justify-start items-stretch gap-8 lg:flex-row lg:items-start">
                                        <div className="flex-1 max-w-72 min-w-48 inline-flex flex-col justify-start items-start">
                                            <div className="inline-flex justify-start items-center gap-0.5">
                                                <div className="justify-start text-gray-900 text-lg font-semibold font-['Inter'] leading-7">Additional information</div>
                                                <div className="justify-start text-violet-500 text-sm font-semibold font-['Inter'] leading-5">*</div>
                                            </div>
                                        </div>
                                    </div >
                                    <div className="self-stretch h-px bg-gray-200" />
                                    <div className="self-stretch inline-flex justify-start items-start gap-8 flex-wrap content-start">
                                        <div className="flex-1 bg-white rounded-xl shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)] outline outline-1 outline-offset-[-1px] outline-gray-200 inline-flex flex-col justify-start items-start overflow-hidden">
                                            <div className="self-stretch p-6 bg-white flex flex-col justify-start items-start gap-6">
                                                <div className="self-stretch flex flex-col justify-start items-stretch gap-6 lg:flex-row lg:items-start">
                                                    <div className="flex-1 inline-flex flex-col justify-start items-start gap-1.5">
                                                        <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
                                                            <FieldGroup>
                                                                <Controller
                                                                    name="PTIN"
                                                                    control={form.control}
                                                                    render={({ field, fieldState }) => (
                                                                        <Field data-invalid={fieldState.invalid}>
                                                                            <div className="justify-start items-start gap-0.5 inline-flex">
                                                                                <FieldLabel
                                                                                    htmlFor="Pcode"
                                                                                    className="text-[#344053] text-sm font-medium leading-tight"
                                                                                >
                                                                                    PTIN# (for Enrolled Agents only)
                                                                                </FieldLabel>
                                                                            </div>

                                                                            <Input
                                                                                  className="focus-visible:border-blue-500 border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500"
                                                                                {...field}
                                                                                id="ptin"
                                                                                placeholder="Enter PTIN (if applicable)"
                                                                                aria-invalid={fieldState.invalid}
                                                                            />

                                                                            {fieldState.invalid && (
                                                                                <FieldError errors={[fieldState.error]} />
                                                                            )}
                                                                        </Field>
                                                                    )}
                                                                />
                                                            </FieldGroup>
                                                        </div>
                                                    </div>
                                                    <div className="flex-1 inline-flex flex-col justify-start items-start gap-1.5">
                                                        <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
                                                            <FieldGroup>
                                                                <Controller
                                                                    name="CFPID"
                                                                    control={form.control}
                                                                    render={({ field, fieldState }) => (
                                                                        <Field data-invalid={fieldState.invalid}>
                                                                            <div className="justify-start items-start gap-0.5 inline-flex">
                                                                                <FieldLabel
                                                                                    htmlFor="CFPID"
                                                                                    className="text-[#344053] text-sm font-medium leading-tight"
                                                                                >
                                                                                    CFP ID# (for CFP designation holders only)
                                                                                </FieldLabel>
                                                                            </div>

                                                                            <Input
                                                                                  className="focus-visible:border-blue-500 border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500"
                                                                                {...field}
                                                                                id="CFPID"
                                                                                placeholder="Enter CFP ID (if applicable)"
                                                                                aria-invalid={fieldState.invalid}
                                                                            />

                                                                            {fieldState.invalid && (
                                                                                <FieldError errors={[fieldState.error]} />
                                                                            )}
                                                                        </Field>
                                                                    )}
                                                                />
                                                            </FieldGroup>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
                                                    <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
                                                        <FieldGroup>
                                                            <Controller
                                                                name="companyName"
                                                                control={form.control}
                                                                render={({ field, fieldState }) => (
                                                                    <Field data-invalid={fieldState.invalid}>
                                                                        <FieldLabel htmlFor="companyname" className="text-[#344053] text-sm font-medium leading-tight">
                                                                            Company Name/ Firm Name
                                                                        </FieldLabel>

                                                                        <div className="relative w-full">
                                                                            <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                                                                            <Input
                                                                                  className="pl-10 focus-visible:border-blue-500 border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500"
                                                                                {...field}
                                                                                id="companyname"
                                                                                placeholder="Enter company name"
                                                                    
                                                                                aria-invalid={fieldState.invalid}
                                                                            />
                                                                        </div>

                                                                        {fieldState.invalid && (
                                                                            <FieldError errors={[fieldState.error]} />
                                                                        )}
                                                                    </Field>
                                                                )}
                                                            />
                                                        </FieldGroup>
                                                    </div>
                                                </div>
                                                <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
                                                    <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
                                                        <FieldGroup>
                                                            <Controller
                                                                name="address1"
                                                                control={form.control}
                                                                render={({ field, fieldState }) => (
                                                                    <Field data-invalid={fieldState.invalid}>
                                                                        <div className="justify-start items-start gap-0.5 inline-flex">
                                                                            <FieldLabel
                                                                                htmlFor="address1"
                                                                                className="text-[#344053] text-sm font-medium leading-tight"
                                                                            >
                                                                                Billing Address
                                                                            </FieldLabel>
                                                                            <span className="text-[#7e56d8] text-sm font-medium leading-tight">
                                                                                *
                                                                            </span>
                                                                        </div>

                                                                        <div className="relative w-full">
                                                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground">
                                                                                <svg
                                                                                    width="20"
                                                                                    height="20"
                                                                                    viewBox="0 0 20 20"
                                                                                    fill="none"
                                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                                >
                                                                                    <path
                                                                                        d="M3.33398 6.5C3.33398 5.09987 3.33398 4.3998 3.60647 3.86502C3.84615 3.39462 4.2286 3.01217 4.69901 2.77248C5.23379 2.5 5.93385 2.5 7.33398 2.5H12.6673C14.0674 2.5 14.7675 2.5 15.3023 2.77248C15.7727 3.01217 16.1552 3.39462 16.3948 3.86502C16.6673 4.3998 16.6673 5.09987 16.6673 6.5V17.5L14.3757 15.8333L12.2923 17.5L10.0007 15.8333L7.70898 17.5L5.62565 15.8333L3.33398 17.5V6.5Z"
                                                                                        stroke="#667085"
                                                                                        strokeWidth="1.66667"
                                                                                        strokeLinecap="round"
                                                                                        strokeLinejoin="round"
                                                                                    />
                                                                                </svg>
                                                                            </span>

                                                                            <Input
                                                                                  className="pl-10 focus-visible:border-blue-500 border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500"
                                                                                {...field}
                                                                                id="billingAddress"
                                                                                placeholder="Enter billing address"
                                                                                
                                                                                aria-invalid={fieldState.invalid}
                                                                            />
                                                                        </div>

                                                                        {fieldState.invalid && (
                                                                            <FieldError errors={[fieldState.error]} />
                                                                        )}
                                                                    </Field>
                                                                )}
                                                            />
                                                        </FieldGroup>
                                                    </div>
                                                </div>
                                                <div className="self-stretch inline-flex justify-start items-start gap-8 flex-wrap content-start">
                                                    <FieldGroup>
                                                        <Controller
                                                            name="country"
                                                            control={form.control}
                                                            render={({ field, fieldState }) => (
                                                                <Field data-invalid={fieldState.invalid} className='flex'>
                                                                    <div className="inline-flex justify-start items-center gap-0.5">
                                                                        <FieldLabel
                                                                            htmlFor="country"
                                                                            className="text-slate-700 text-sm font-semibold leading-tight"
                                                                        >
                                                                            Country
                                                                        </FieldLabel>
                                                                    </div>

                                                                    <div className="relative w-full">
                                                                        <Select value={field.value} onValueChange={field.onChange}>
                                                                            <SelectTrigger className="w-full focus-visible:border-blue-500 border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500"
                                                                             id="country">
                                                                                <SelectValue placeholder="Select Country" />
                                                                            </SelectTrigger>

                                                                            <SelectContent className="border-gray-200 z-50 bg-white">
                                                                                {countryList.map(([code, name]) => (
                                                                                    <SelectItem key={code} value={code}>
                                                                                        <div className="flex items-center gap-2">
                                                                                            <ReactCountryFlag
                                                                                                countryCode={code}
                                                                                                svg
                                                                                                style={{ width: "20px", height: "14px" }}
                                                                                            />
                                                                                            {name}
                                                                                        </div>
                                                                                    </SelectItem>
                                                                                ))}
                                                                            </SelectContent>
                                                                        </Select>
                                                                    </div>

                                                                    {fieldState.invalid && (
                                                                        <FieldError errors={[fieldState.error]} />
                                                                    )}
                                                                </Field>
                                                            )}
                                                        />
                                                    </FieldGroup>
                                                </div >
                                                <div className="self-stretch flex flex-col justify-start items-stretch gap-6 lg:flex-row lg:items-start">
                                                    <div className="flex-1 inline-flex flex-col justify-start items-start gap-1.5">
                                                        <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
                                                            <FieldGroup>
                                                                <Controller
                                                                    name="city"
                                                                    control={form.control}
                                                                    render={({ field, fieldState }) => (
                                                                        <Field data-invalid={fieldState.invalid}>
                                                                            <div className="justify-start items-start gap-0.5 inline-flex">
                                                                                <FieldLabel
                                                                                    htmlFor="city"
                                                                                    className="text-[#344053] text-sm font-medium leading-tight"
                                                                                >
                                                                                    City
                                                                                </FieldLabel>
                                                                                <span className="text-[#7e56d8] text-sm font-medium leading-tight">
                                                                                    *
                                                                                </span>
                                                                            </div>

                                                                            <Input
                                                                                {...field}
                                                                                id="city"
                                                                                className="focus-visible:border-blue-500 border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500"
                                                                                placeholder="Enter city"
                                                                                aria-invalid={fieldState.invalid}
                                                                            />

                                                                            {fieldState.invalid && (
                                                                                <FieldError errors={[fieldState.error]} />
                                                                            )}
                                                                        </Field>
                                                                    )}
                                                                />
                                                            </FieldGroup>
                                                        </div>
                                                    </div>
                                                    <div className="flex-1 inline-flex flex-col justify-start items-start gap-1.5" >
                                                        <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
                                                            <FieldGroup>
                                                                <Controller
                                                                    name="state"
                                                                    control={form.control}
                                                                    render={({ field, fieldState }) => (
                                                                        <Field data-invalid={fieldState.invalid}>
                                                                            <div className="justify-start items-start gap-0.5 inline-flex">
                                                                                <FieldLabel
                                                                                    htmlFor="state"
                                                                                    className="text-[#344053] text-sm font-medium leading-tight"
                                                                                >
                                                                                    State/Province
                                                                                </FieldLabel>
                                                                                <span className="text-[#7e56d8] text-sm font-medium leading-tight">
                                                                                    *
                                                                                </span>
                                                                            </div>

                                                                            <Input
                                                                                className="focus-visible:border-blue-500 border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500"
                                                                                {...field}
                                                                                id="state"
                                                                                placeholder="Enter state/province"
                                                                                aria-invalid={fieldState.invalid}
                                                                            />

                                                                            {fieldState.invalid && (
                                                                                <FieldError errors={[fieldState.error]} />
                                                                            )}
                                                                        </Field>
                                                                    )}
                                                                />
                                                            </FieldGroup>
                                                        </div>
                                                    </div >
                                                    <div className="flex-1 inline-flex flex-col justify-start items-start gap-1.5" >
                                                        <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
                                                            <FieldGroup>
                                                                <Controller
                                                                    name="PIN"
                                                                    control={form.control}
                                                                    render={({ field, fieldState }) => (
                                                                        <Field data-invalid={fieldState.invalid}>
                                                                            <div className="justify-start items-start gap-0.5 inline-flex">
                                                                                <FieldLabel
                                                                                    htmlFor="PIN"
                                                                                    className="text-[#344053] text-sm font-medium leading-tight"
                                                                                >
                                                                                    Zip/Postal Code
                                                                                </FieldLabel>
                                                                                <span className="text-[#7e56d8] text-sm font-medium leading-tight">
                                                                                    *
                                                                                </span>
                                                                            </div>

                                                                            <Input
                                                                                  className="focus-visible:border-blue-500 border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500"
                                                                                {...field}
                                                                                id="zipCode"
                                                                                placeholder="Enter zip/postal code"
                                                                                aria-invalid={fieldState.invalid}
                                                                            />

                                                                            {fieldState.invalid && (
                                                                                <FieldError errors={[fieldState.error]} />
                                                                            )}
                                                                        </Field>
                                                                    )}
                                                                />
                                                            </FieldGroup>
                                                        </div>
                                                    </div >
                                                </div >
                                                <div className="self-stretch inline-flex justify-center items-center gap-2 overflow-hidden" >
                                                    <FieldGroup>
                                                        <Controller
                                                            name="newsletter1"
                                                            control={form.control}
                                                            render={({ field, fieldState }) => (
                                                                <Field data-invalid={fieldState.invalid} className="w-full">
                                                                    <div className="flex items-start gap-2">
                                                                        <Checkbox
                                                                            id="newsletter1"
                                                                            checked={field.value === true}
                                                                            onCheckedChange={(value) => {
                                                                                field.onChange(value === true)
                                                                                form.clearErrors("newsletter1")
                                                                            }}
                                                                            onBlur={field.onBlur}
                                                                            className="size-5 flex-none rounded-[4px] border-[1.5px] border-gray-400 [&_[data-slot=checkbox-indicator]>svg]:size-3.5 [&_[data-slot=checkbox-indicator]>svg]:text-white data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600"
                                                                        />
                                                                        <label htmlFor="newsletter1" className="text-[#475467] text-base font-normal font-['Inter'] leading-normal">
                                                                            I accept CPE Warehouse’s{' '}
                                                                            <span className="font-bold underline mx-1">Terms</span> and{' '}
                                                                            <span className="font-semibold underline mx-1">Privacy Policy</span>
                                                                        </label>
                                                                    </div>
                                                                    {fieldState.invalid && (
                                                                                <FieldError errors={[fieldState.error]} />
                                                                            )}
                                                                </Field>
                                                            )}
                                                        />
                                                    </FieldGroup>
                                                </div >
                                                <div className="self-stretch inline-flex justify-start items-start gap-6">
                                                    <div className="text-center justify-start"><span className="text-zinc-900 text-base font-normal font-['Manrope'] leading-5">*By click on &quot;Save Changes&quot;, I agree  Asterid Group Inc., dba CPE  Warehouse </span><span className="text-zinc-900 text-base font-bold font-['Manrope'] underline leading-5">Terms</span><span className="text-zinc-900 text-base font-normal font-['Manrope'] leading-5"> and </span><span className="text-zinc-900 text-base font-bold font-['Manrope'] underline leading-5">Privacy Policy</span></div>
                                                </div>
                                            </div >
                                            <div className="self-stretch pb-4 flex flex-col justify-start items-center gap-4">
                                                <div className="self-stretch h-px bg-gray-200" />
                                                <Button type='submit' className="rounded-full text-white cursor-pointer bg-[#2970fe] hover:bg-[#134ab7] px-5 py-3 w-[90%] mx-auto h-[50px] font-semibold font-['Inter'] leading-7  text-lg" variant="default">
                                                     Save changes
                                                </Button>
                                            </div>
                                        </div >
                                    </div >
                                </div >
                            </div >
                        </div >
                    </div >
                    <Dialog open={success} onOpenChange={setSuccess}>
                        <DialogContent
                            showCloseButton={false}
                            className="z-100 max-w-[1200px] rounded-none border-0 bg-[#f5f5f5] p-0 shadow-none"
                        >
                            <DialogTitle className="sr-only">Profile update successful</DialogTitle>
                            <div className="relative w-full  bg-[#f5f5f5]">
                                <DialogClose asChild>
                                    <button
                                        type="button"
                                        className="absolute right-8 top-8 flex h-10 w-10 items-center justify-center rounded-full bg-transparent text-4xl font-light text-[#111827] hover:text-[#000]"
                                        aria-label="Close"
                                    >
                                        <X className="h-12 w-12" />
                                    </button>
                                </DialogClose>

                                <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                                    <div className="mb-8 flex h-28 w-28 items-center justify-center rounded-full bg-[#63c98a] shadow-[0_10px_30px_rgba(34,197,94,0.25)]">
                                        <Check className="h-16 w-16 text-white" strokeWidth={3} />
                                    </div>

                                    <div className="mb-10 text-center text-[24px] font-semibold uppercase tracking-tight text-[#111827]">
                                        {successMessage}
                                    </div>

                                    <DialogClose asChild>
                                        <button
                                            type="button"
                                            className="flex h-10 w-[280px] items-center cursor-pointer justify-center rounded-xl bg-[#0b2d5c] text-xl font-bold uppercase tracking-wide text-white shadow-[0_8px_20px_rgba(11,45,92,0.25)] transition hover:bg-[#0d3a75]"
                                        >
                                            CLOSE
                                        </button>
                                    </DialogClose>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>

                    <Dialog open={error} onOpenChange={setError}>
                        <DialogContent
                            showCloseButton={false}
                            className="z-100 max-w-[560px] rounded-[28px] border-0 bg-white p-0 shadow-[0_24px_80px_rgba(17,24,39,0.2)]"
                        >
                             <DialogTitle className="sr-only">Profile update successful</DialogTitle>
                            <div className="relative w-full p-8 text-center">
                                <DialogClose asChild>
                                    <button
                                        type="button"
                                        className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full bg-transparent text-[#111827] hover:text-[#000]"
                                        aria-label="Close"
                                    >
                                        <X className="h-7 w-7" />
                                    </button>
                                </DialogClose>

                                <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#ef4444] mx-auto">
                                    <X className="h-10 w-10 text-white" strokeWidth={3} />
                                </div>

                                <DialogDescription className="text-base text-[#374151]">
                                    {errorMessage.toLowerCase().includes("password")
                                        ? "Please re-enter your password for security reasons"
                                        : errorMessage}
                                </DialogDescription>

                                <DialogClose asChild>
                                    <button
                                        type="button"
                                        className="mt-8 flex h-12 w-full items-center justify-center rounded-xl bg-[#0b2d5c] text-base font-bold uppercase text-white hover:bg-[#0d3a75]"
                                    >
                                        CLOSE
                                    </button>
                                </DialogClose>
                            </div>
                        </DialogContent>
                    </Dialog>
                </form>
            </Form>
        )
    }
}

export default ProfileForm