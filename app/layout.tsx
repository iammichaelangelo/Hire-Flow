import type {Metadata} from "next";
import "./globals.css";

export const metadata:Metadata={
 title:"HireFlow AI | Intelligent Resume Screening",
 description:"AI-powered resume screening by Acuña Digital Solutions."
};

export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en"><body>{children}</body></html>;
}
