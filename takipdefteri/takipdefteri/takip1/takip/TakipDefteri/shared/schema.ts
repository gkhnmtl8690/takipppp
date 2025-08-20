import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, json, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const schools = pgTable("schools", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  academicYearStart: text("academic_year_start").notNull(),
  midtermBreakStart: text("midtermBreakStart").notNull(),
  firstTermStart: text("firstTermStart"),
  firstGradeEnd: text("firstGradeEnd"),
  midtermBreakEnd: text("midtermBreakEnd"),
  secondGradeEnd: text("secondGradeEnd"),
  secondTermStart: text("secondTermStart"),
  thirdGradeEnd: text("thirdGradeEnd"),
  summerBreakStart: text("summerBreakStart"),
  summerBreakEnd: text("summerBreakEnd"),
  fourthGradeEnd: text("fourthGradeEnd"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const classes = pgTable("classes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  schoolId: varchar("school_id").references(() => schools.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  schoolNumber: text("school_number").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  classId: varchar("class_id").references(() => classes.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const evaluations = pgTable("evaluations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").references(() => students.id),
  week: integer("week").notNull(),
  year: integer("year").notNull(),
  plus: integer("plus").default(0),
  minus: integer("minus").default(0),
  fivePlus: integer("five_plus").default(0),
  absent: integer("absent").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSchoolSchema = createInsertSchema(schools).omit({
  id: true,
  createdAt: true,
}).extend({
  academicYearStart: z.string().optional(),
  midtermBreakStart: z.string().optional(),
});

export const insertClassSchema = createInsertSchema(classes).omit({
  id: true,
  createdAt: true,
});

export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  createdAt: true,
});

export const insertEvaluationSchema = createInsertSchema(evaluations).omit({
  id: true,
  createdAt: true,
});

export const schoolSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  academicYearStart: z.string().nullable(),
  midtermBreakStart: z.string().nullable(),
  firstTermStart: z.string().nullable(),
  firstGradeEnd: z.string().nullable(),
  midtermBreakEnd: z.string().nullable(),
  secondGradeEnd: z.string().nullable(),
  secondTermStart: z.string().nullable(),
  thirdGradeEnd: z.string().nullable(),
  summerBreakStart: z.string().nullable(),
  summerBreakEnd: z.string().nullable(),
  fourthGradeEnd: z.string().nullable(),
  createdAt: z.date(),
});

export type School = typeof schools.$inferSelect;
export type Class = typeof classes.$inferSelect;
export type Student = typeof students.$inferSelect;
export type Evaluation = typeof evaluations.$inferSelect;
export type InsertSchool = z.infer<typeof insertSchoolSchema>;
export type InsertClass = z.infer<typeof insertClassSchema>;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type InsertEvaluation = z.infer<typeof insertEvaluationSchema>;