'use server'

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// app/actions.ts
export async function createTodo(userId: string, formData: FormData) { // <-- Note the parameter order changed
  const title = formData.get("title") as string;
  if (!title) return { error: "Title is required" };

  try {
    await prisma.todo.create({ data: { title, userId } });
    revalidatePath("/");
  } catch (e) {
    // This will print the EXACT reason it is failing to your VS Code terminal!
    console.error("💥 CREATE TODO ERROR:", e); 
    return { error: "Failed to create todo" };
  }
}

export async function toggleTodo(id: string, completed: boolean) {
  await prisma.todo.update({ where: { id }, data: { completed } });
  revalidatePath("/");
}

export async function deleteTodo(id: string) {
  await prisma.todo.delete({ where: { id } });
  revalidatePath("/");
}

import bcrypt from "bcrypt";
import { redirect } from "next/navigation";

// ... (your existing createTodo, toggleTodo, deleteTodo actions) ...

export async function registerUser(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  // Hash the password before saving it to the database
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    await prisma.user.create({
      data: { 
        email, 
        password: hashedPassword 
      }
    });
  } catch (error) {
    throw new Error("User already exists or database error");
  }

  // Redirect to the login page after successful registration
  redirect("/api/auth/signin");
}

