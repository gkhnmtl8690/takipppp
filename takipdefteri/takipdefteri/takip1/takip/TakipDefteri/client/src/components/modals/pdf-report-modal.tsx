
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface PdfReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  classId: string;
  className: string;
}

export default function PdfReportModal({ isOpen, onClose, classId, className }: PdfReportModalProps) {
  const [schoolName, setSchoolName] = useState("");
  const [selectedClass, setSelectedClass] = useState(className);
  const [term, setTerm] = useState("1");
  const [grade, setGrade] = useState("1");

  const handleGeneratePDF = () => {
    const params = new URLSearchParams({
      schoolName,
      className: selectedClass,
      term,
      grade
    });
    window.open(`/api/classes/${classId}/report?${params}`, '_blank');
    onClose();
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md bg-dark-surface border-gray-700">
        <DialogHeader>
          <DialogTitle className="text-white">PDF Rapor Oluştur</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="schoolName" className="text-white">Okul Adı</Label>
            <Input
              id="schoolName"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value.toUpperCase())}
              placeholder="OKUL ADINI GİRİN"
              className="bg-dark-bg border-gray-600 text-white"
            />
          </div>
          
          <div>
            <Label htmlFor="className" className="text-white">Sınıf Adı</Label>
            <Input
              id="className"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value.toUpperCase())}
              placeholder="SINIF ADINI GİRİN"
              className="bg-dark-bg border-gray-600 text-white"
            />
          </div>
          
          <div>
            <Label htmlFor="term" className="text-white">Dönem</Label>
            <Select value={term} onValueChange={setTerm}>
              <SelectTrigger className="bg-dark-bg border-gray-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-dark-surface border-gray-700">
                <SelectItem value="1" className="text-white">1. Dönem</SelectItem>
                <SelectItem value="2" className="text-white">2. Dönem</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="grade" className="text-white">Not Dönemi</Label>
            <Select value={grade} onValueChange={setGrade}>
              <SelectTrigger className="bg-dark-bg border-gray-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-dark-surface border-gray-700">
                <SelectItem value="1" className="text-white">1. Not</SelectItem>
                <SelectItem value="2" className="text-white">2. Not</SelectItem>
                {term === "2" && (
                  <>
                    <SelectItem value="3" className="text-white">3. Not</SelectItem>
                    <SelectItem value="4" className="text-white">4. Not</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="flex gap-3 mt-6">
          <Button
            onClick={handleClose}
            variant="outline"
            className="flex-1 border-gray-600 text-white hover:bg-gray-700"
          >
            İptal
          </Button>
          <Button
            onClick={handleGeneratePDF}
            disabled={!schoolName.trim() || !selectedClass.trim()}
            className="flex-1 btn-warning"
          >
            PDF Oluştur
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
