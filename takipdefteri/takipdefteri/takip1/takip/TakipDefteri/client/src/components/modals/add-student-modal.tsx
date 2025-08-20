import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface AddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  classId: string;
}

export default function AddStudentModal({ isOpen, onClose, classId }: AddStudentModalProps) {
  const [schoolNumber, setSchoolNumber] = useState("");
  const [fullName, setFullName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolNumber.trim() || !fullName.trim()) return;

    const nameParts = fullName.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    if (!firstName) {
      toast({
        title: "Hata",
        description: "Lütfen en az bir isim girin",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await apiRequest("POST", `/api/classes/${classId}/students`, {
        schoolNumber: schoolNumber.trim(),
        firstName,
        lastName,
      });

      queryClient.invalidateQueries({ queryKey: ["/api/classes", classId, "students"] });
      queryClient.invalidateQueries({ queryKey: ["/api/classes"] });
      
      toast({
        title: "Başarılı",
        description: `${firstName} ${lastName} öğrencisi eklendi`,
      });
      
      setSchoolNumber("");
      setFullName("");
      onClose();
    } catch (error) {
      toast({
        title: "Hata",
        description: "Öğrenci eklenirken bir hata oluştu",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-dark-surface border-gray-600 text-white max-w-md mx-4">
        <DialogHeader>
          <DialogTitle data-testid="text-add-student-title">Öğrenci Ekle</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="school-number" className="block text-sm font-medium mb-2">
              Okul Numarası
            </Label>
            <Input
              id="school-number"
              type="text"
              value={schoolNumber}
              onChange={(e) => setSchoolNumber(e.target.value)}
              className="w-full bg-dark-surface-2 border-gray-600 text-white focus:ring-primary focus:border-transparent"
              placeholder="001"
              required
              data-testid="input-school-number"
            />
          </div>
          
          <div>
            <Label htmlFor="full-name" className="block text-sm font-medium mb-2">
              Ad Soyad
            </Label>
            <Input
              id="full-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value.toUpperCase())}
              className="w-full bg-dark-surface-2 border-gray-600 text-white focus:ring-primary focus:border-transparent"
              placeholder="AHMET YILMAZ"
              required
              data-testid="input-full-name"
            />
          </div>
          
          <Button
            type="submit"
            disabled={isLoading || !schoolNumber.trim() || !fullName.trim()}
            className="w-full btn-success py-3 font-semibold"
            data-testid="button-add-student"
          >
            {isLoading ? "Ekleniyor..." : "Öğrenciyi Ekle"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
