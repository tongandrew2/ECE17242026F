
"use client";
import { useState } from "react";
import { authClient } from "@/src/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { redirect } from "next/navigation";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import Header from "@/components/ui/header";
import { GraduationCap } from "lucide-react";

function formatValidationMessage(message: string): string {
  const matches = [
    ...message.matchAll(
      /\[(?:(?:body|query|params)\.)?([^\]]+)\]\s*([^[\r\n]+?)(?=(?:[,;]\s*\[|$))/g
    ),
  ];

  return matches
    .map(([, field, errorText]) => {
      const readableField = field
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (str) => str.toUpperCase());

      // Remove any trailing semicolons or commas from the individual error text
      const cleanError = errorText.replace(/[;,]\s*$/, "").trim();

      return `${readableField}: ${cleanError}`;
    })
    .join("\n");
}



export default function SignupPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{
    type: "success" | "error";
    message: string;
  } | null> (null);


  const {data : session} = authClient.useSession();
  if(session && session.user.role == "STUDENT") {
    redirect("/student");
   }
  
  else if(session && session.user.role == "PROFESSOR") {
    redirect("/professor");
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setMessage(null);

    if(isSignUp) {
      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
      });


      if(!name || name == "") {
        setMessage({type: "error", message: "Please enter a name."});
      }

      else if (error) {
        const message = error.message;
        if(error.code == "VALIDATION_ERROR" && message != undefined) {
          setMessage({type: "error", message: formatValidationMessage(message)});
        }
        else {
          setMessage({type: "error", message: "Unexpected signup error."})
        }
      } else {
        setMessage({type: "success", message: "Account created successfully!"});
      }
    }

    //Sign in
    else {
      const { error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        setMessage({type: "error", message: error.message ?? "Unexpected login error."});
      } else {
        setMessage({type: "success", message: "Signed in successfully!"});
      }

    }

  }

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">

    <Card className="w-full max-w-sm mx-auto">
      <CardHeader className="items-center text-center justify-center">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-7 w-7 text-indigo-700" />
          <span className="text-xl font-bold">
            OfficeHours
          </span>
        </div>

        <CardDescription>
          Academic scheduling platform
        </CardDescription>
      </CardHeader>



      <CardContent className="space-y-2">
      <form onSubmit={handleSubmit}>

      <div className="space-y-2">


       {isSignUp && <>
        <Label className="justify-center" htmlFor="name">Name</Label>
        <Input
          id="name"
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        </>
       }

        <Label className="justify-center" htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="example@utoronto.ca"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Label className="justify-center" htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        
        {!isSignUp && <Button className="w-full" type="submit" variant="default">Log in</Button>}
        {isSignUp && <Button className="w-full" type="submit" variant="default">Create account</Button>}
        </div>
      </form>

      {/*error message and regular message*/}
      {message && message.type == "success" && <div className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">{message.message}</div>}
      {message && message.type == "error" && <div className="whitespace-pre-line rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{message.message}</div>}


      <div className="mt-4 text-center text-sm">
        {isSignUp ? (
          <>
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => {setIsSignUp(false); setMessage(null)}}
              className="font-medium text-indigo-700 hover:underline"
            >
              Log in
            </button>
          </>
        ) : (
          <>
            Don't have an account?{" "}
            <button
              type="button"
              onClick={() => {setIsSignUp(true); setMessage(null)}}
              className="font-medium text-indigo-700 hover:underline"
            >
              Sign up
            </button>
          </>
        )}
      </div>
      </CardContent>
    </Card>

      
    </main>
  );
}
