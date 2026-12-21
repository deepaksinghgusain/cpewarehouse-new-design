"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from "@/components/ui/dialog";
import { imageUrl } from "@/lib/constants";
import Image from "next/image";

export default function FacultySection({ res }: any) {
    const [selectedFaculty, setSelectedFaculty] = useState<any>(null);
    const [open, setOpen] = useState(false);

    const handleOpen = (faculty: any) => {
        setSelectedFaculty(faculty);
        setOpen(true);        
    };

    return (
        <>
            {/* ===== Faculty Grid ===== */}
            <section className="w-[90%] mx-auto">
                <div className="grid grid-cols-1 gap-5 py-10 sm:grid-cols-2 lg:grid-cols-4">
                    {res?.data?.length > 0 &&
                        res.data.map((faculty: any, index: number) => (
                            <div
                                key={faculty.id ?? index}
                                className="group relative isolate flex h-full min-w-0 flex-col overflow-hidden rounded-[2rem] bg-white ring-1 ring-slate-200 shadow-[0_24px_60px_-32px_rgba(16,24,40,0.28)] transition-all duration-500 hover:-translate-y-2 hover:ring-slate-300 hover:shadow-[0_32px_70px_-28px_rgba(16,24,40,0.38)]"
                            >
                                <div className="relative h-[270px] shrink-0 overflow-hidden bg-[#f8fafc]">
                                    <Image
                                        src={imageUrl + faculty.attributes.image.data.attributes.url}
                                        alt={`${faculty.attributes?.firstName ?? ""} ${faculty.attributes?.lastName ?? ""}`}
                                        fill
                                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                        className="object-contain object-top transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "contain",
                                            objectPosition: "center top",
                                        }}
                                    />
                                </div>
                                <div className="h-px shrink-0 bg-slate-200" />
                                <div className="flex flex-1 items-end bg-white p-5">
                                    <div className="w-full">
                                        <div className="text-[18px] font-semibold leading-[30px] text-[#101828]">
                                            {faculty.attributes.firstName}{" "}
                                            {faculty.attributes.lastName}
                                        </div>
                                        {faculty.attributes?.shortDesc &&
                                            faculty.attributes.shortDesc !== "." && (
                                                <div className="mt-2 text-sm font-medium leading-6 text-[#475467]">
                                                    {faculty.attributes.shortDesc}
                                                </div>
                                            )}
                                        <button
                                            type="button"
                                            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#2970FE] transition-colors hover:text-[#155eef]"
                                            onClick={() => handleOpen(faculty)}
                                        >
                                            Read Bio
                                            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                                <path d="M4.16797 9.99999H15.8346M15.8346 9.99999L10.0013 4.16666M15.8346 9.99999L10.0013 15.8333" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                </div>
            </section>

            {/* ===== Dialog ===== */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="!fixed !inset-0 !max-w-none !translate-x-0 !translate-y-0 z-100 overflow-y-auto rounded-none border-0 bg-white p-0 sm:!inset-auto sm:!left-1/2 sm:!top-1/2 sm:!-translate-x-1/2 sm:!-translate-y-1/2 sm:!max-w-4xl sm:w-[calc(100%-2rem)] sm:max-h-[90dvh] sm:rounded-[2rem]">
                    <DialogTitle className="sr-only">
                        {selectedFaculty
                            ? `${selectedFaculty.attributes.firstName} ${selectedFaculty.attributes.lastName} faculty profile`
                            : "Faculty profile"}
                    </DialogTitle>
                    <div className="w-full">
                        <div className="grid grid-cols-1 border-b border-slate-200 sm:grid-cols-[280px_1fr]">
                            <div className="relative h-[220px] overflow-hidden bg-[#f8fafc] sm:h-[240px] sm:border-r sm:border-slate-200">
                                {selectedFaculty?.attributes?.image?.data?.attributes?.url && (
                                    <Image
                                        fill
                                        sizes="(max-width: 640px) 100vw, 280px"
                                        className="object-contain object-top"
                                        src={imageUrl + selectedFaculty.attributes.image.data.attributes.url}
                                        alt={`${selectedFaculty?.attributes?.firstName ?? ""} ${selectedFaculty?.attributes?.lastName ?? ""}`}
                                    />
                                )}
                            </div>

                            <div className="flex items-center p-5 sm:p-8">
                                <div className="w-full">
                                <div className="break-words text-2xl font-semibold leading-8 text-[#101828] sm:text-3xl sm:leading-9">
                                    {selectedFaculty?.attributes?.firstName} {selectedFaculty?.attributes?.lastName}
                                </div>
                                {selectedFaculty?.attributes?.shortDesc &&
                                    selectedFaculty.attributes.shortDesc !== "." && (
                                        <div className="mt-2 break-words text-base leading-6 text-[#475467]">
                                            {selectedFaculty.attributes.shortDesc}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="p-5 sm:p-8">
                            <div className="mt-6 rounded-2xl border border-slate-200 bg-[#f8fafc] p-5">
                                <div className="text-lg font-semibold leading-7 text-[#101828]">
                                    Teaches Course Topics
                                </div>
                                <div className="mt-2 text-sm leading-6 text-[#475467]">
                                    {selectedFaculty?.attributes?.topics}
                                </div>
                            </div>

                            <div className="mt-8">
                                <div className="text-lg font-semibold leading-7 text-[#101828]">
                                    Bio
                                </div>
                                <div
                                    className="mt-3 text-base leading-7 text-[#475467]"
                                    dangerouslySetInnerHTML={{ __html: selectedFaculty?.attributes?.bioData }}
                                />
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog >
        </>
    );
}