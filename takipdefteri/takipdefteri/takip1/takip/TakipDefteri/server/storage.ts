import { type School, type Class, type Student, type Evaluation, type InsertSchool, type InsertClass, type InsertStudent, type InsertEvaluation } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // School methods
  getSchool(): Promise<School | undefined>;
  getSchools(): Promise<School[]>;
  createSchool(school: InsertSchool): Promise<School>;
  createOrUpdateSchool(school: InsertSchool): Promise<School>;
  getSchoolById(id: string): Promise<School | undefined>;

  // Class methods
  getClasses(): Promise<Class[]>;
  getClass(id: string): Promise<Class | undefined>;
  createClass(classData: InsertClass): Promise<Class>;
  deleteClass(id: string): Promise<boolean>;

  // Student methods
  getStudentsByClass(classId: string): Promise<Student[]>;
  getStudent(id: string): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  createStudents(students: InsertStudent[]): Promise<Student[]>;
  deleteStudent(id: string): Promise<boolean>;

  // Evaluation methods
  getEvaluationsByStudent(studentId: string, year: number): Promise<Evaluation[]>;
  getEvaluation(studentId: string, week: number, year: number): Promise<Evaluation | undefined>;
  createOrUpdateEvaluation(evaluation: InsertEvaluation): Promise<Evaluation>;
  resetEvaluations(classId: string, year: number): Promise<boolean>;
  getEvaluationsByClassAndDateRange(classId: string, startDate: Date, endDate: Date): Promise<Evaluation[]>;
  getEvaluationsByClass(classId: string, year: number): Promise<Evaluation[]>;
  getAllStudents(): Promise<Student[]>;
}

export class MemStorage implements IStorage {
  private schools: Map<string, School>;
  private classes: Map<string, Class>;
  private students: Map<string, Student>;
  private evaluations: Map<string, Evaluation>;

  constructor() {
    this.schools = new Map();
    this.classes = new Map();
    this.students = new Map();
    this.evaluations = new Map();
  }

  async getSchool(): Promise<School | undefined> {
    // In-memory, we assume there's at most one school managed directly
    return Array.from(this.schools.values())[0];
  }

  async getSchools(): Promise<School[]> {
    return Array.from(this.schools.values());
  }

  async createSchool(schoolData: InsertSchool): Promise<School> {
    const id = randomUUID();
    const school: School = {
      ...schoolData,
      id,
      createdAt: new Date(),
      academicYearStart: schoolData.academicYearStart || '2025-09-08',
      midtermBreakStart: schoolData.midtermBreakStart || '2025-11-10',
      firstTermStart: schoolData.firstTermStart || null,
      firstGradeEnd: schoolData.firstGradeEnd || null,
      midtermBreakEnd: schoolData.midtermBreakEnd || null,
      secondGradeEnd: schoolData.secondGradeEnd || null,
      secondTermStart: schoolData.secondTermStart || null,
      thirdGradeEnd: schoolData.thirdGradeEnd || null,
      summerBreakStart: schoolData.summerBreakStart || null,
      summerBreakEnd: schoolData.summerBreakEnd || null,
      fourthGradeEnd: schoolData.fourthGradeEnd || null,
    };
    this.schools.set(id, school);
    console.log("School created:", school);
    return school;
  }

  async createOrUpdateSchool(schoolData: InsertSchool): Promise<School> {
    const existingSchool = await this.getSchool();

    // Default values based on the provided changes
    const defaultAcademicYearStart = '2025-09-08';
    const defaultMidtermBreakStart = '2025-11-10';

    const schoolToSave: InsertSchool = {
      ...schoolData,
      academicYearStart: schoolData.academicYearStart || defaultAcademicYearStart,
      midtermBreakStart: schoolData.midtermBreakStart || defaultMidtermBreakStart,
      // Ensure other date fields are also handled if they are considered required and might be missing
      firstTermStart: schoolData.firstTermStart || null,
      firstGradeEnd: schoolData.firstGradeEnd || null,
      midtermBreakEnd: schoolData.midtermBreakEnd || null,
      secondGradeEnd: schoolData.secondGradeEnd || null,
      secondTermStart: schoolData.secondTermStart || null,
      thirdGradeEnd: schoolData.thirdGradeEnd || null,
      summerBreakStart: schoolData.summerBreakStart || null,
      summerBreakEnd: schoolData.summerBreakEnd || null,
      fourthGradeEnd: schoolData.fourthGradeEnd || null,
    };


    if (existingSchool) {
      // Update existing school
      const updatedSchool: School = {
        ...existingSchool,
        ...schoolToSave,
        id: existingSchool.id, // Keep the existing ID
        createdAt: existingSchool.createdAt // Keep the existing creation date
      };
      this.schools.set(existingSchool.id, updatedSchool);
      return updatedSchool;
    } else {
      // Create new school
      const id = randomUUID();
      const school: School = {
        ...schoolToSave,
        id,
        createdAt: new Date(),
      };
      this.schools.set(id, school);
      return school;
    }
  }

  async getClasses(): Promise<Class[]> {
    return Array.from(this.classes.values());
  }

  async getClass(id: string): Promise<Class | undefined> {
    return this.classes.get(id);
  }

  async createClass(classData: InsertClass): Promise<Class> {
    const id = randomUUID();
    const newClass: Class = {
      id,
      name: classData.name,
      schoolId: classData.schoolId || null, // Assuming schoolId can be optional or handled by relation
      createdAt: new Date()
    };
    this.classes.set(id, newClass);
    return newClass;
  }

  async deleteClass(id: string): Promise<boolean> {
    return this.classes.delete(id);
  }

  async getStudentsByClass(classId: string): Promise<Student[]> {
    return Array.from(this.students.values()).filter(student => student.classId === classId);
  }

  async getStudent(id: string): Promise<Student | undefined> {
    return this.students.get(id);
  }

  async createStudent(studentData: InsertStudent): Promise<Student> {
    const id = randomUUID();
    const student: Student = {
      ...studentData,
      id,
      createdAt: new Date(),
      classId: studentData.classId || null // Assuming classId can be optional or handled by relation
    };
    this.students.set(id, student);
    return student;
  }

  async createStudents(studentsData: InsertStudent[]): Promise<Student[]> {
    const students: Student[] = [];
    for (const studentData of studentsData) {
      const student = await this.createStudent(studentData);
      students.push(student);
    }
    return students;
  }

  async deleteStudent(id: string): Promise<boolean> {
    return this.students.delete(id);
  }

  async getEvaluationsByStudent(studentId: string, year: number): Promise<Evaluation[]> {
    return Array.from(this.evaluations.values()).filter(
      evaluation => evaluation.studentId === studentId && evaluation.year === year
    );
  }

  async getEvaluation(studentId: string, week: number, year: number): Promise<Evaluation | undefined> {
    return Array.from(this.evaluations.values()).find(
      evaluation => evaluation.studentId === studentId && evaluation.week === week && evaluation.year === year
    );
  }

  async createOrUpdateEvaluation(evaluationData: InsertEvaluation): Promise<Evaluation> {
    const existing = await this.getEvaluation(
      evaluationData.studentId!, // Assuming studentId is mandatory for evaluation
      evaluationData.week,
      evaluationData.year
    );

    if (existing) {
      const updated: Evaluation = { ...existing, ...evaluationData };
      this.evaluations.set(existing.id, updated);
      return updated;
    } else {
      const id = randomUUID();
      const evaluation: Evaluation = {
        ...evaluationData,
        id,
        createdAt: new Date(),
        studentId: evaluationData.studentId!, // Assuming studentId is mandatory
        plus: evaluationData.plus || null, // Default to null if not provided
        minus: evaluationData.minus || null,
        fivePlus: evaluationData.fivePlus || null,
        absent: evaluationData.absent || null
      };
      this.evaluations.set(id, evaluation);
      return evaluation;
    }
  }

  async resetEvaluations(classId: string, year: number): Promise<boolean> {
    const students = await this.getStudentsByClass(classId);
    for (const student of students) {
      const evaluations = await this.getEvaluationsByStudent(student.id, year);
      evaluations.forEach(evaluation => {
        this.evaluations.delete(evaluation.id);
      });
    }
    return true;
  }

  async getEvaluationsByClassAndDateRange(classId: string, startDate: Date, endDate: Date): Promise<Evaluation[]> {
    const students = await this.getStudentsByClass(classId);
    const studentIds = new Set(students.map(s => s.id));

    return Array.from(this.evaluations.values()).filter(evaluation => {
      if (!studentIds.has(evaluation.studentId!)) return false;

      const evalDate = new Date(evaluation.createdAt);
      return evalDate >= startDate && evalDate <= endDate;
    });
  }

  async getSchoolById(id: string): Promise<School | undefined> {
    const result = Array.from(this.schools.values()).find(school => school.id === id);
    return result;
  }

  async getEvaluationsByClass(classId: string, year: number): Promise<Evaluation[]> {
    const students = await this.getStudentsByClass(classId);
    const studentIds = new Set(students.map(s => s.id));

    return Array.from(this.evaluations.values()).filter(evaluation => {
      if (!studentIds.has(evaluation.studentId!)) return false;
      return evaluation.year === year;
    });
  }

  async getAllStudents(): Promise<Student[]> {
    return Array.from(this.students.values());
  }
}

export const storage = new MemStorage();