import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Upload, UserPlus, FileText, Trash2 } from "lucide-react";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import StudentEvaluationCard from "@/components/student-evaluation-card";
import AddStudentModal from "@/components/modals/add-student-modal";
import FileUploadModal from "@/components/modals/file-upload-modal";
import PdfReportModal from "@/components/modals/pdf-report-modal";
import type { Class } from "@shared/schema";

export default function ClassDetail() {
  const [, params] = useRoute("/class/:id");
  const classId = params?.id;
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showFileUploadModal, setShowFileUploadModal] = useState(false);
  const [showPdfReportModal, setShowPdfReportModal] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
  const [showTotalView, setShowTotalView] = useState(false); // Changed from showTotal to showTotalView
  const { toast } = useToast();

  const { data: classInfo, isLoading: classLoading } = useQuery<Class>({
    queryKey: ["/api/classes", classId],
    enabled: !!classId,
  });

  const { data: students = [], isLoading: studentsLoading } = useQuery({
    queryKey: ["/api/classes", classId, "students"],
    enabled: !!classId,
  });

  const getCurrentWeekInfo = () => {
    const now = new Date();
    const weekNumber = Math.ceil((now.getTime() - new Date("2025-09-08").getTime()) / (7 * 24 * 60 * 60 * 1000));
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + 1); // Monday
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 4); // Friday

    return `Hafta ${Math.max(1, weekNumber)} - ${startOfWeek.toLocaleDateString('tr-TR')} / ${endOfWeek.toLocaleDateString('tr-TR')}`;
  };

  const handleGeneratePDF = () => {
    setShowPdfReportModal(true);
  };

  const handleStudentSelection = (studentId: string, selected: boolean) => {
    const newSelected = new Set(selectedStudents);
    if (selected) {
      newSelected.add(studentId);
    } else {
      newSelected.delete(studentId);
    }
    setSelectedStudents(newSelected);
  };

  const handleDeleteSelected = async () => {
    if (selectedStudents.size === 0) return;

    setIsDeleting(true);
    try {
      await Promise.all(
        Array.from(selectedStudents).map(studentId =>
          apiRequest("DELETE", `/api/students/${studentId}`)
        )
      );

      queryClient.invalidateQueries({ queryKey: ["/api/classes", classId, "students"] });
      setSelectedStudents(new Set());

      toast({
        title: "Başarılı",
        description: `${selectedStudents.size} öğrenci silindi`,
      });
    } catch (error) {
      toast({
        title: "Hata",
        description: "Öğrenciler silinirken bir hata oluştu",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Sort students by school number
  const sortedStudents = [...students].sort((a, b) => {
    const aNum = parseInt(a.schoolNumber) || 0;
    const bNum = parseInt(b.schoolNumber) || 0;
    return aNum - bNum;
  });

  if (classLoading || studentsLoading) {
    return (
      <div className="min-h-screen bg-dark-bg text-white flex items-center justify-center">
        <div className="text-center">Yükleniyor...</div>
      </div>
    );
  }

  if (!classInfo) {
    return (
      <div className="min-h-screen bg-dark-bg text-white flex items-center justify-center">
        <div className="text-center">Sınıf bulunamadı</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg text-white">
      <header className="bg-dark-surface p-4 flex items-center">
        <Link href="/">
          <Button
            variant="ghost"
            size="icon"
            className="mr-4 rounded-full hover:bg-dark-surface-2"
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold" data-testid="text-class-name">
            {classInfo.name}
          </h1>
          <p className="text-sm text-gray-400" data-testid="text-week-info">
            {getCurrentWeekInfo()}
          </p>
        </div>
      </header>

      <div className="p-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={() => setShowFileUploadModal(true)}
            className="btn-info py-3 px-4 font-medium text-center flex flex-col items-center"
            data-testid="button-upload-file"
          >
            <Upload className="h-5 w-5 mb-1" />
            <span className="text-sm">Dosya Yükle</span>
          </Button>
          <Button
            onClick={() => setShowAddStudentModal(true)}
            className="btn-success py-3 px-4 font-medium text-center flex flex-col items-center"
            data-testid="button-add-student"
          >
            <UserPlus className="h-5 w-5 mb-1" />
            <span className="text-sm">Öğrenci Ekle</span>
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Button
            onClick={handleGeneratePDF}
            className="btn-warning py-2 text-sm font-medium"
            data-testid="button-generate-pdf"
          >
            <FileText className="h-3 w-3 mr-1" />
            PDF Rapor
          </Button>
          <Button
            onClick={() => setShowTotalView(!showTotalView)}
            className="btn-info py-2 text-sm font-medium"
            data-testid="button-show-total"
          >
            {showTotalView ? "Haftalık" : "Toplam"}
          </Button>
          <Button
            onClick={handleDeleteSelected}
            disabled={selectedStudents.size === 0 || isDeleting}
            className="btn-error py-2 text-sm font-medium"
            data-testid="button-delete-selected"
          >
            <Trash2 className="h-3 w-3 mr-1" />
            Sil ({selectedStudents.size})
          </Button>
        </div>
      </div>

      <div className="px-4 pb-4">
        <h3 className="font-semibold mb-3" data-testid="text-evaluation-title">Öğrenci Değerlendirme</h3>

        {sortedStudents.length > 0 ? (
          <div className="space-y-2">
            {sortedStudents.map((student: any) => (
              <StudentEvaluationCard 
                key={student.id} 
                student={student}
                selectedForDeletion={selectedStudents.has(student.id)}
                onSelectionChange={handleStudentSelection}
                showTotalView={showTotalView}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-400">
            <p data-testid="text-no-students">Bu sınıfta henüz öğrenci bulunmuyor</p>
            <p className="text-sm mt-2">Öğrenci eklemek için yukarıdaki butonları kullanın</p>
          </div>
        )}
      </div>

      <AddStudentModal
        isOpen={showAddStudentModal}
        onClose={() => setShowAddStudentModal(false)}
        classId={classId!}
      />

      <FileUploadModal
        isOpen={showFileUploadModal}
        onClose={() => setShowFileUploadModal(false)}
        classId={classId!}
      />

      <PdfReportModal
        isOpen={showPdfReportModal}
        onClose={() => setShowPdfReportModal(false)}
        classId={classId!}
        className={classInfo?.name || ""}
      />
    </div>
  );
}