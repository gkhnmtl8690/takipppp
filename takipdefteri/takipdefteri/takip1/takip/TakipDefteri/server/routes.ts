
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertSchoolSchema, insertClassSchema, insertStudentSchema, insertEvaluationSchema } from "@shared/schema";
import multer from 'multer';
import * as XLSX from 'xlsx';
import mammoth from 'mammoth';
import PDFDocument from 'pdfkit';

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(null, false);
    }
  }
});

// Puanlama mantığı merkezi bir fonksiyonda toplandı
function calculateScore(totalMinus: number, totalFivePlus: number): number {
    let finalScore = 100;
    finalScore -= Math.floor(totalMinus / 2) * 5;
    finalScore += Math.floor(totalFivePlus / 2) * 5;
    finalScore = Math.min(finalScore, 100);
    return finalScore;
}


export async function registerRoutes(app: Express): Promise<Server> {

  // School routes
  app.get("/api/school", async (req, res) => {
    try {
      const school = await storage.getSchool();
      res.json(school);
    } catch (error) {
      res.status(500).json({ message: "Failed to get school settings" });
    }
  });

  app.post("/api/school", async (req, res) => {
    try {
      const data = insertSchoolSchema.parse(req.body);
      const school = await storage.createOrUpdateSchool(data);
      res.json(school);
    } catch (error) {
      res.status(400).json({ message: "Invalid school data" });
    }
  });

  app.get("/api/schools", async (req, res) => {
    try {
      const schools = await storage.getSchools();
      res.json(schools);
    } catch (error) {
      res.status(500).json({ message: "Failed to get schools" });
    }
  });

  app.get("/api/schools/:id", async (req, res) => {
    try {
      const school = await storage.getSchoolById(req.params.id);
      if (!school) {
        return res.status(404).json({ message: "School not found" });
      }
      res.json(school);
    } catch (error) {
      res.status(500).json({ message: "Failed to get school" });
    }
  });

  app.post("/api/schools", async (req, res) => {
    try {
      const data = insertSchoolSchema.parse(req.body);
      const school = await storage.createSchool(data);
      res.json(school);
    } catch (error) {
      res.status(400).json({ message: "Invalid school data" });
    }
  });

  // Class routes
  app.get("/api/classes", async (req, res) => {
    try {
      const classes = await storage.getClasses();
      const students = await storage.getAllStudents();
      const studentsByClassId = new Map(classes.map(c => [c.id, []]));
      students.forEach(s => {
          if (studentsByClassId.has(s.classId)) {
              studentsByClassId.get(s.classId)!.push(s);
          }
      });
      const classesWithStudentCount = classes.map(classItem => {
          const studentCount = studentsByClassId.get(classItem.id)?.length || 0;
          return { ...classItem, studentCount };
      });
      res.json(classesWithStudentCount);
    } catch (error) {
      res.status(500).json({ message: "Failed to get classes" });
    }
  });

  app.get("/api/classes/:id", async (req, res) => {
    try {
      const classItem = await storage.getClass(req.params.id);
      if (!classItem) {
        return res.status(404).json({ message: "Class not found" });
      }
      res.json(classItem);
    } catch (error) {
      res.status(500).json({ message: "Failed to get class" });
    }
  });

  app.post("/api/classes", async (req, res) => {
    try {
      const data = insertClassSchema.parse(req.body);
      const classItem = await storage.createClass(data);
      res.json(classItem);
    } catch (error) {
      res.status(400).json({ message: "Invalid class data" });
    }
  });

  app.delete("/api/classes/:id", async (req, res) => {
    try {
      const success = await storage.deleteClass(req.params.id);
      if (success) {
        res.json({ message: "Class deleted successfully" });
      } else {
        res.status(404).json({ message: "Class not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete class" });
    }
  });

  // Student routes
  app.get("/api/classes/:classId/students", async (req, res) => {
    try {
      const students = await storage.getStudentsByClass(req.params.classId);
      const currentYear = new Date().getFullYear();
      const allEvaluations = await storage.getEvaluationsByClass(req.params.classId, currentYear);
      const evaluationsByStudentId = new Map();
      allEvaluations.forEach(evaluations => {
          if (!evaluationsByStudentId.has(evaluations.studentId)) {
              evaluationsByStudentId.set(evaluations.studentId, []);
          }
          evaluationsByStudentId.get(evaluations.studentId)!.push(evaluations);
      });
      const studentsWithEvaluations = students.map((student) => {
          const studentEvaluations = evaluationsByStudentId.get(student.id) || [];
          let totalPlus = 0, totalMinus = 0, totalFivePlus = 0, totalAbsent = 0;

          studentEvaluations.forEach(evaluation => {
            totalPlus += evaluation.plus || 0;
            totalMinus += evaluation.minus || 0;
            totalFivePlus += evaluation.fivePlus || 0;
            totalAbsent += evaluation.absent || 0;
          });
          const finalScore = calculateScore(totalMinus, totalFivePlus);
          return {
            ...student,
            totalPlus,
            totalMinus,
            totalFivePlus,
            totalAbsent,
            finalScore,
            evaluations: studentEvaluations
          };
        });

      res.json(studentsWithEvaluations);
    } catch (error) {
      res.status(500).json({ message: "Failed to get students" });
    }
  });

  app.post("/api/classes/:classId/students", async (req, res) => {
    try {
      const data = insertStudentSchema.parse({
        ...req.body,
        classId: req.params.classId
      });
      const student = await storage.createStudent(data);
      res.json(student);
    } catch (error) {
      res.status(400).json({ message: "Invalid student data" });
    }
  });

  app.post("/api/classes/:classId/students/bulk", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      let students: any[] = [];

      if (req.file.mimetype.includes('spreadsheet') || req.file.mimetype.includes('excel')) {
        // Handle Excel files
        const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }); // Get as array of arrays

        students = (data as any[][])
          .filter((row, index) => index > 0 && row && row.length >= 2) // Skip header row if exists
          .map((row: any[]) => {
            const schoolNumber = String(row[0] || '').trim(); // 1. sütun: okul no
            const fullName = String(row[1] || '').trim();     // 2. sütun: ad soyad
            const nameParts = fullName.split(' ');

            return {
              schoolNumber,
              firstName: (nameParts[0] || '').toUpperCase(),
              lastName: nameParts.slice(1).join(' ').toUpperCase() || '',
              classId: req.params.classId
            };
          })
      } else if (req.file.mimetype.includes('word')) {
        // Handle Word files
        const result = await mammoth.extractRawText({ buffer: req.file.buffer });
        const lines = result.value.split('\n');

        students = lines
          .filter(line => line.trim())
          .map(line => {
            // "okul no - ad soyad" formatını kontrol et
            if (line.includes(' - ')) {
              const parts = line.split(' - ');
              const schoolNumber = parts[0].trim();
              const nameParts = parts[1].trim().split(' ');
              return {
                schoolNumber,
                firstName: (nameParts[0] || '').toUpperCase(),
                lastName: nameParts.slice(1).join(' ').toUpperCase() || '',
                classId: req.params.classId
              };
            }
            // Eski format (tab, virgül, noktalı virgül ile ayrılmış)
            const parts = line.split(/[\t|,;]/);
            return {
              schoolNumber: parts[0]?.trim() || '',
              firstName: (parts[1]?.trim() || '').toUpperCase(),
              lastName: (parts[2]?.trim() || '').toUpperCase(),
              classId: req.params.classId
            };
          })
          .filter(student => student.schoolNumber && student.firstName);
      } else if (req.file.mimetype === 'text/plain') {
        // Handle TXT files
        const text = req.file.buffer.toString('utf-8');
        const lines = text.split('\n');

        students = lines
          .filter(line => line.trim())
          .map(line => {
            // "okul no - ad soyad" formatını kontrol et
            if (line.includes(' - ')) {
              const parts = line.split(' - ');
              const schoolNumber = parts[0].trim();
              const nameParts = parts[1].trim().split(' ');
              return {
                schoolNumber,
                firstName: (nameParts[0] || '').toUpperCase(),
                lastName: nameParts.slice(1).join(' ').toUpperCase() || '',
                classId: req.params.classId
              };
            }
            const parts = line.split(/[\t|,;]/);
            return {
              schoolNumber: parts[0]?.trim() || '',
              firstName: (parts[1]?.trim() || '').toUpperCase(),
              lastName: (parts[2]?.trim() || '').toUpperCase(),
              classId: req.params.classId
            };
          })
          .filter(student => student.schoolNumber && student.firstName);
      }

      if (students.length === 0) {
        return res.status(400).json({ message: "No valid student data found in file" });
      }

      const createdStudents = await storage.createStudents(students);
      res.json(createdStudents);
    } catch (error) {
      res.status(500).json({ message: "Failed to process file" });
    }
  });

  // Evaluation routes
  app.post("/api/students/:studentId/evaluate", async (req, res) => {
    try {
      const { week, year, type } = req.body;
      const studentId = req.params.studentId;

      const existing = await storage.getEvaluation(studentId, week, year);

      let evaluationData: any = {
        studentId,
        week,
        year,
        plus: existing?.plus || 0,
        minus: existing?.minus || 0,
        fivePlus: existing?.fivePlus || 0,
        absent: existing?.absent || 0
      };

      if (type === 'absent') {
        evaluationData = {
          ...evaluationData,
          plus: 0,
          minus: 0,
          fivePlus: 0,
          absent: 1
        };
      } else if (type === 'plus') {
        if (evaluationData.absent === 0 && evaluationData.plus === 0 && evaluationData.minus === 0) {
          evaluationData.plus = 1;
        }
      } else if (type === 'minus') {
        if (evaluationData.absent === 0 && evaluationData.minus === 0 && evaluationData.plus === 0) {
          evaluationData.minus = 1;
        }
      } else if (type === 'fivePlus') {
        if (evaluationData.absent === 0) {
          evaluationData.fivePlus = Math.min(evaluationData.fivePlus + 1, 10);
        }
      }

      const evaluation = await storage.createOrUpdateEvaluation(evaluationData);
      res.json(evaluation);
    } catch (error) {
      res.status(500).json({ message: "Failed to save evaluation" });
    }
  });

  // PDF Report generation
  app.get("/api/classes/:classId/report", async (req, res) => {
    try {
      const classItem = await storage.getClass(req.params.classId);
      const { schoolName, className, term, grade } = req.query;

      if (!classItem) {
        return res.status(404).json({ message: "Class not found" });
      }

      const students = await storage.getStudentsByClass(req.params.classId);
      const currentYear = new Date().getFullYear();
      const school = await storage.getSchool();
      const allEvaluations = await storage.getEvaluationsByClass(req.params.classId, currentYear);
      const evaluationsByStudentId = new Map(students.map(s => [s.id, []]));
      allEvaluations.forEach(evaluation => {
          if (evaluationsByStudentId.has(evaluation.studentId)) {
              evaluationsByStudentId.get(evaluation.studentId)!.push(evaluation);
          }
      });

      let startDate, endDate;
      if (term === '1') {
        if (grade === '1') {
          startDate = new Date(school?.firstTermStart || '2025-09-08');
          endDate = new Date(school?.firstGradeEnd || '2025-11-07');
        } else {
          startDate = new Date(school?.midtermBreakEnd || '2025-11-17');
          endDate = new Date(school?.secondGradeEnd || '2026-01-09');
        }
      } else {
        if (grade === '1') {
          startDate = new Date(school?.secondTermStart || '2026-02-02');
          endDate = new Date(school?.secondGradePdfEnd || '2026-04-10');
        } else {
          startDate = new Date(school?.secondTermSecondGradeStart || '2026-04-13');
          endDate = new Date(school?.secondTermSecondGradeEnd || '2026-06-12');
        }
      }

      res.setHeader('Content-Type', 'application/pdf; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(className || classItem.name)}-${term}-donem-${grade}-not-rapor.pdf"`);

      const doc = new PDFDocument({
        margin: 15,
        size: 'A4',
        layout: 'portrait',
        bufferPages: true
      });

      doc.pipe(res);

      // Türkçe karakter desteği için font kaydı ve kullanımı
      try {
        doc.registerFont('NotoSans-Regular', '../../../../assets/NotoSans-Regular.ttf');
        doc.fontSize(10);
        doc.font('NotoSans-Regular');
      } catch (error) {
        console.warn('Font loading failed, using default font:', error);
        doc.fontSize(10);
      }

      const title1 = '2025-2026 EĞİTİM ÖĞRETİM YILI';
      const title2 = `${schoolName || 'OKUL ADI'}`;
      const title3 = `${className || classItem.name} MÜZİK DERSİ ${term}. DÖNEM ${grade}. NOT`;
      const title4 = 'DERS ETKİNLİKLERİNE KATILIM ÖLÇEĞİ';

      doc.text(title1, { align: 'center' });
      doc.moveDown(0.3);
      doc.text(title2, { align: 'center' });
      doc.moveDown(0.3);
      doc.text(title3, { align: 'center' });
      doc.moveDown(0.3);
      doc.text(title4, { align: 'center' });
      doc.moveDown(0.5);

      const msPerDay = 24 * 60 * 60 * 1000;
      const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / msPerDay);
      const totalWeeks = Math.ceil(totalDays / 7);

      const weeks = [];
      for (let i = 0; i < totalWeeks; i++) {
        const weekStart = new Date(startDate.getTime() + (i * 7 * msPerDay));
        const weekEnd = new Date(weekStart.getTime() + (6 * msPerDay));
        weeks.push({
          number: i + 1,
          startDate: weekStart,
          endDate: weekEnd
        });
      }

      const tableStartY = 80;
      const studentCount = students.length;
      const availableHeight = 720;
      const headerHeight = 40;
      const availableRowHeight = availableHeight - headerHeight;
      const rowHeight = Math.max(12, Math.min(18, availableRowHeight / Math.max(studentCount, 1)));

      const noWidth = 35;
      const nameWidth = 100;
      const scoreWidth = 35;
      const maxWeeks = weeks.length;
      const availableWeekWidth = 555 - noWidth - nameWidth - scoreWidth;
      const cellWidth = Math.max(25, availableWeekWidth / maxWeeks);

      let currentY = tableStartY;
      let startX = 15;

      doc.fontSize(7);
      doc.font('NotoSans-Regular');
      let currentX = startX;

      doc.rect(currentX, currentY, noWidth, headerHeight).stroke();
      doc.text('OKUL', currentX + 2, currentY + 5, { width: noWidth - 4, align: 'center' });
      doc.text('NO', currentX + 2, currentY + 15, { width: noWidth - 4, align: 'center' });
      currentX += noWidth;

      doc.rect(currentX, currentY, nameWidth, headerHeight).stroke();
      doc.text('AD SOYAD', currentX + 2, currentY + 18, {
        width: nameWidth - 4,
        align: 'center'
      });
      currentX += nameWidth;

      weeks.forEach((week, index) => {
        doc.rect(currentX, currentY, cellWidth, headerHeight).stroke();
        const startDateStr = `${week.startDate.getDate().toString().padStart(2, '0')}.${(week.startDate.getMonth() + 1).toString().padStart(2, '0')}.${week.startDate.getFullYear()}`;
        const endDateStr = `${week.endDate.getDate().toString().padStart(2, '0')}.${(week.endDate.getMonth() + 1).toString().padStart(2, '0')}.${week.endDate.getFullYear()}`;
        doc.fontSize(6);
        doc.text(`${week.number}.HAFTA`, currentX + 1, currentY + 2, { width: cellWidth - 2, align: 'center' });
        doc.text(`${startDateStr} - ${endDateStr}`, currentX + 1, currentY + 12, { width: cellWidth - 2, align: 'center' });
        currentX += cellWidth;
      });

      doc.rect(currentX, currentY, scoreWidth, headerHeight).stroke();
      doc.fontSize(7);
      doc.text('ALDIĞI', currentX + 2, currentY + 12, { width: scoreWidth - 4, align: 'center' });
      doc.text('NOT', currentX + 2, currentY + 22, { width: scoreWidth - 4, align: 'center' });

      currentY += headerHeight;

      students.forEach((student, index) => {
        const studentEvaluations = evaluationsByStudentId.get(student.id) || [];
        const weeklyEvaluations = new Map();
        studentEvaluations.forEach(evaluation => {
          const weekNumber = evaluation.week;
          if (weekNumber >= 1 && weekNumber <= totalWeeks) {
            if (!weeklyEvaluations.has(weekNumber)) {
              weeklyEvaluations.set(weekNumber, { plus: 0, minus: 0, fivePlus: 0, absent: 0 });
            }
            const weekData = weeklyEvaluations.get(weekNumber);
            weekData.plus += evaluation.plus || 0;
            weekData.minus += evaluation.minus || 0;
            weekData.fivePlus += evaluation.fivePlus || 0;
            weekData.absent += evaluation.absent || 0;
          }
        });

        let totalMinus = 0, totalFivePlus = 0;
        weeklyEvaluations.forEach(weekData => {
          totalMinus += weekData.minus;
          totalFivePlus += weekData.fivePlus;
        });

        const finalScore = calculateScore(totalMinus, totalFivePlus);
        
        doc.fontSize(6);
        doc.font('NotoSans-Regular');
        currentX = startX;

        doc.rect(currentX, currentY, noWidth, rowHeight).stroke();
        doc.text(student.schoolNumber || '', currentX + 2, currentY + (rowHeight/2) - 3, { width: noWidth - 4, align: 'center' });
        currentX += noWidth;

        doc.rect(currentX, currentY, nameWidth, rowHeight).stroke();
        const fullName = `${student.firstName || ''} ${student.lastName || ''}`;
        doc.text(fullName, currentX + 2, currentY + (rowHeight/2) - 3, { width: nameWidth - 4, align: 'left' });
        currentX += nameWidth;

        for (let i = 1; i <= maxWeeks; i++) {
          doc.rect(currentX, currentY, cellWidth, rowHeight).stroke();
          const weekData = weeklyEvaluations.get(i);
          let cellText = '';
          if (weekData) {
            if (weekData.absent > 0) {
              cellText = 'G';
            } else {
              const parts = [];
              if (weekData.plus > 0) parts.push('+');
              if (weekData.minus > 0) parts.push('-');
              if (weekData.fivePlus > 0) parts.push(`${weekData.fivePlus}*5+`);
              cellText = parts.join(' ');
            }
          }
          doc.text(cellText, currentX + 1, currentY + (rowHeight/2) - 3, { width: cellWidth - 2, align: 'center' });
          currentX += cellWidth;
        }

        doc.rect(currentX, currentY, scoreWidth, rowHeight).stroke();
        doc.text(finalScore.toString(), currentX + 2, currentY + (rowHeight/2) - 3, { width: scoreWidth - 4, align: 'center' });
        currentY += rowHeight;
      });

      doc.end();
    } catch (error) {
      console.error('PDF generation error:', error);
      res.status(500).json({ message: "Failed to generate report" });
    }
  });

  app.delete("/api/students/:studentId", async (req, res) => {
    try {
      const { studentId } = req.params;
      if (!studentId) {
        return res.status(400).json({ message: "Student ID is required" });
      }
      await storage.deleteStudent(studentId);
      res.json({ message: "Student deleted successfully" });
    } catch (error) {
      console.error("Error deleting student:", error);
      res.status(500).json({ message: "Failed to delete student" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
