import { Footer } from '@/components/shared/Footer';
import { Header } from '@/components/shared/Header';
import LoadingUI from '@/components/ui/loading';
import { Metadata } from 'next';
import React from 'react'
import ScrollToTop from "@/components/shared/ScrollToTop";


export default function GuestLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <div className='flex h-screen flex-col'>
            <Header />
            <ScrollToTop />
            <main className='flex-1 wrapper'>{children}</main>
            <Footer />

            {/* <script type="text/javascript">
                var Tawk_API=Tawk_API||{ }, Tawk_LoadStart=new Date();
                (function(){
                let s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
                s1.async=true;
                s1.src='https://embed.tawk.to/6565e3f026949f7911358e0e/1hgb04ppv';
                s1.charset='UTF-8';
                s1.setAttribute('crossorigin','*');
                s0.parentNode.insertBefore(s1,s0);
                })();
            </script> */}
        </div>
    );
}