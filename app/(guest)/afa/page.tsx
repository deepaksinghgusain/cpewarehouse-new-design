import Image from 'next/image'
import { ArrowRight, Zap } from 'lucide-react'
import { getPageContent } from '@/services/common';
import Link from 'next/link'
import { imageUrl } from '@/lib/constants';

const contributions = [
    {
        title: 'Our Contribution',
        points: [
            'We donate $1 to the Alzheimer’s Foundation of America with every purchase you make.',
            'Alzheimer’s disease is the 6th leading cause of death in the U.S., and we’re dedicated to supporting breakthroughs in its treatment.',
        ],
    },
    {
        title: 'Alzheimer’s Financial and Health Impact',
        points: [
            'In 2019, Alzheimer’s cost the U.S. $290 billion, projected to rise to $1.1 trillion by 2050.',
            'Currently, 5.8 million Americans are living with Alzheimer’s, a number expected to nearly triple by 2050.',
        ],
    },
    {
        title: 'Our Ongoing Commitment',
        points: [
            'Apart from serving our customers, we aim to contribute to the next big breakthrough in Alzheimer’s treatment.',
            'Every purchase helps fund research that will bring us closer to a cure.',
        ],
    },
]

const Page = async () => {

    const res = await getPageContent('afa');
    let givingBack: any;

    if (res) {
        givingBack = res?.data[0]?.attributes?.blocks.filter((res: { __component: string; }) => res.__component === 'blocks.giving-back')[0];
    }

    return (
        <section className="mx-auto w-[90%] px-5 py-12 mt-20 sm:mt-0 sm:px-8 sm:py-14 lg:px-10 lg:py-16">
            <header className="mb-9 sm:mb-11">
                <h1 className="text-2xl font-semibold tracking-tight text-[#101828] sm:text-[30px] sm:leading-9">
                    {givingBack?.title}
                </h1>
                <p className="mt-3 max-w-3xl text-sm leading-6 text-[#475467] sm:text-base">
                    {givingBack?.sub_title}
                </p>
            </header>

            <div className="grid items-center gap-9 md:grid-cols-[1fr_0.98fr] md:gap-10 lg:gap-14">
                <div className="space-y-7 sm:space-y-8">
                    {givingBack?.list?.map((list : any) => (
                        <article key={list.title} className="flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#e4e7ec] text-[#344054]">
                                <Zap aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.8} />
                            </span>
                            <div className="min-w-0 pt-1">
                                <h2 className="text-sm font-semibold leading-5 text-[#101828] sm:text-base">
                                    {list.title}
                                </h2>
                                <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs leading-[1.55] text-[#475467] sm:text-sm">
                                    {list?.item?.map((item : any, index: number) => (
                                        <li key={index}>{item.value}</li>
                                    ))}
                                </ul>
                            </div>
                        </article>
                    ))}

                    <Link
                        href={givingBack?.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-12 inline-flex items-center gap-2 text-xs font-medium text-[#6941c6] underline underline-offset-2 transition-colors hover:text-[#53389e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6941c6] sm:text-sm"
                    >
                        Visit www.alzfdn.org for more information.
                        <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                    </Link>
                </div>

                <div className="relative isolate aspect-[4/3] w-full overflow-hidden bg-[#e8efdf] sm:aspect-[1.15/1] md:aspect-[1.05/1]">
                    <Image
                        src={imageUrl + givingBack?.image?.data?.attributes?.url}
                        alt="A caregiver sharing a warm moment with an older woman"
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover object-center"
                        priority
                    />
                </div>
            </div>
        </section>
    )
}

export default Page