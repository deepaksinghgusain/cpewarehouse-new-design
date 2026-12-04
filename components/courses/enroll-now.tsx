"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { addToCartRequest } from "@/store/actions/cart-actions";
import { toast } from "react-toastify";
import {
  ApolloClient,
  ApolloLink,
  gql,
  HttpLink,
  InMemoryCache,
} from "@apollo/client";

const httpLink = new HttpLink({
  uri: process.env.NEXT_PUBLIC_API_BASE_URL + "/graphql",
});

const authLink = new ApolloLink((operation, forward) => {
  const token = localStorage.getItem("token");

  operation.setContext(({ headers = {} }) => ({
    headers: {
      ...headers,
      Authorization: token ? `Bearer ${token}` : "",
    },
  }));

  return forward(operation);
});

const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});

export async function checkAlreadyCoursePurchased(id: number, email: string) {
  const { data }: { data: any } = await client.query({
    query: getAlreadyCoursePurchasedGQL(id, email),
    fetchPolicy: "network-only",
  });

  if (!data) return {};

  return data;
}

function getAlreadyCoursePurchasedGQL(id: number, email: string) {
  return gql`query{
      userCourses( sort: ["purchasedOn:desc"],
       pagination:{limit:-1},
       filters:
       {
         user:{email :{ eq: "${email}" }}
         course:{id :{ eq: ${id}}}
       }){
        data{
         id
           attributes{
             status
             completedOn
             joinUrl
             course{
               data{
                 id
                   attributes{
                     title
                     startDate
                     slug
                     webinarId
                     videoUrl
                     
                       category{
                         data{
                           attributes{
                             title
                           }
                         }
                       }
                   }
               }
             }
             user{
               data{
                 id
                 attributes{
                   username
                 }
               }
             }
            }
           }  
         }
       }`;
}

const EnrollNowCart = ({
  course,
  quantity,
  type,
  className
}: {
  course: any;
  quantity: number;
  type?: string;
  className?: string;
}) => {
  const [isPurchased, setIsPurchased] = useState(false);
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const callbackUrl = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;

  const normalizeCourse = (selectedCourse: any) => {
    const attributes = selectedCourse?.attributes ?? selectedCourse ?? {};
    return {
      id: selectedCourse?.id ?? attributes?.id ?? 0,
      title: selectedCourse?.title ?? attributes?.title ?? "",
      price: attributes?.price ?? selectedCourse?.price ?? 0,
      discount: attributes?.discount ?? selectedCourse?.discount ?? 0,
      discountedPrice:
        attributes?.discountedPrice ?? selectedCourse?.discountedPrice ?? 0,
      categoryTitle:
        attributes?.category?.data?.attributes?.title ||
        selectedCourse?.category?.data?.attributes?.title ||
        "",
      endDate: attributes?.endDate ?? selectedCourse?.endDate,
      attributes,
    };
  };

 async function enrollNow2(selectedCourse: any) {
     const isPackage = type === "package";
     const attributes = selectedCourse?.attributes ?? selectedCourse;
 
     const coursesConnection = attributes?.courses;
     const packageCourses = Array.isArray(coursesConnection)
       ? coursesConnection
       : Array.isArray(coursesConnection?.data)
         ? coursesConnection.data
         : null;
 
     if (isPackage && packageCourses !== null && packageCourses.length === 0) {
       toast.error("This package has no courses");
       return;
     }
 
     const isExpiredLiveCourse = (item: any) => {
       const itemAttributes = item?.attributes ?? item;
       const category =
         itemAttributes?.category?.data?.attributes?.title?.toLowerCase();
       const endDate = new Date(itemAttributes?.endDate).getTime();
 
       return category === "live" && Number.isFinite(endDate) && endDate < Date.now();
     };
 
     const hasExpiredCourse = isPackage
       ? (packageCourses ?? []).some(isExpiredLiveCourse)
       : isExpiredLiveCourse(selectedCourse);
 
     if (hasExpiredCourse) {
       toast.error("Course expired");
       return;
     }
 
     const courseId = Number(selectedCourse?.id ?? attributes?.id ?? 0);
 
     const includedCoursesPrice = (packageCourses ?? []).reduce((total: number, item: any) => {
       const itemAttributes = item?.attributes ?? item;
       const discount = Number(itemAttributes?.discount ?? 0);
       const coursePrice = discount > 0
         ? discount
         : Number(itemAttributes?.price ?? 0);
 
       return total + coursePrice;
     }, 0);
 
     // Use the package's own price when provided; otherwise use its included courses' total.
     const realPrice = isPackage
       ? attributes?.price != null
         ? Number(attributes.price)
         : includedCoursesPrice
       : Number(
         attributes?.discount ||
         attributes?.discountedPrice ||
         attributes?.price ||
         0
       );
 
     const cartCourse = isPackage
       ? { ...attributes, newprice: realPrice }
       : attributes;
 
     const token = localStorage.getItem("token");
 
     if (token && !isPackage) {
       const email = localStorage.getItem("email") || "";
       const res = await checkAlreadyCoursePurchased(courseId, email);
       const purchasedCourses = res?.userCourses?.data || [];
       const alreadyPurchased =
         purchasedCourses.length > 0 &&
         Number(purchasedCourses[0]?.attributes?.course?.data?.id) === courseId;
 
       if (alreadyPurchased) {
         toast.error("You have already purchased our course");
         return;
       }
     }
 
     const payload = {
       courseId: isPackage ? 0 : courseId,
       qty: quantity,
       course: cartCourse,
       total: realPrice * quantity,
       packageId: isPackage ? Number(selectedCourse?.id ?? attributes?.id ?? 0) : 0,
     };
 
     if (token) {
       dispatch(addToCartRequest(payload));
       toast.success(`Item ${attributes?.title ?? "Package"} is added to cart`);
     } else {
       localStorage.setItem("cartData", JSON.stringify(payload));
       toast.error("Please login first");
       router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
     }
   }

  return (
    <div className={className ? "item-center" : "self-stretch pt-3 flex-col justify-start items-start flex w-[90%]"}>
      <div
        className={className ? "item-center" : "self-stretch px-6 pb-3 justify-start items-start gap-3 inline-flex"}
        style={{ width: "100%", margin: "auto" }}
      >
        <div
          onClick={() => enrollNow2(course)}
          className={className ? className : "grow cursor-pointer shrink basis-0 h-[40px]  px-[18px] py-3 bg-[#2970fe] rounded-[10px]  shadow-[inset_0px_0px_0px_1px_rgba(16,24,40,0.18)] border-2 border-white justify-center items-center gap-1.5 flex overflow-hidden"}
        >
          <div className="px-0.5 justify-center items-center flex">
            <div
              className="text-white  font-bold font-['Inter'] leading-7"
              style={{ fontSize: "18px" }}
            >
              {course?.category?.data?.attributes?.title == "eBook"
                ? "GET ACCESS"
                : "Enroll now"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnrollNowCart;
