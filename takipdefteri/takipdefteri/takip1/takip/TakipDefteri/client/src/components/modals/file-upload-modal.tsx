import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CloudUpload } from "lucide-react";
import { useState, useRef } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  classId: string;
}

export default function FileUploadModal({ isOpen, onClose, classId }: FileUploadModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await fetch(`/api/classes/${classId}/students/bulk`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();

      queryClient.invalidateQueries({ queryKey: ["/api/classes", classId, "students"] });
      queryClient.invalidateQueries({ queryKey: ["/api/classes"] });
      
      toast({
        title: "Başarılı",
        description: `${result.length} öğrenci eklendi`,
      });
      
      setSelectedFile(null);
      onClose();
    } catch (error) {
      toast({
        title: "Hata",
        description: "Dosya yüklenirken bir hata oluştu",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      setSelectedFile(files[0]);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-dark-surface border-gray-600 text-white max-w-md mx-4">
        <DialogHeader>
          <DialogTitle data-testid="text-file-upload-title">Dosya Yükle</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="text-sm text-gray-400 mb-4">
            Excel, Word veya TXT dosyalarından toplu öğrenci yükleyebilirsiniz.
            <br /><br />
            <strong>Excel Format:</strong> 1. sütun = Okul No, 2. sütun = Ad Soyad
            <br />
            <strong>Word/TXT Format:</strong> Okul No - Ad Soyad
            <br />
            <strong>Örnek:</strong> 001 - Ahmet Yılmaz
          </div>
          
          <div
            className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center cursor-pointer hover:border-gray-500 transition-colors"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={handleBrowseClick}
            data-testid="drop-zone"
          >
            <CloudUpload className="h-12 w-12 text-gray-400 mb-3 mx-auto" />
            {selectedFile ? (
              <div>
                <p className="text-white mb-2" data-testid="text-selected-file">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-gray-500">
                  Dosyayı değiştirmek için tıklayın
                </p>
              </div>
            ) : (
              <div>
                <p className="text-gray-400 mb-2">Dosyayı buraya sürükleyin</p>
                <p className="text-xs text-gray-500 mb-3">veya</p>
                <span className="text-primary hover:text-purple-400">Dosya Seç</span>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileSelect}
              accept=".xlsx,.xls,.docx,.doc,.txt"
              className="hidden"
              data-testid="input-file"
            />
          </div>
          
          <Button
            onClick={handleUpload}
            disabled={!selectedFile || isLoading}
            className="w-full btn-success py-3 font-semibold"
            data-testid="button-upload"
          >
            {isLoading ? "Yükleniyor..." : "Yükle ve İşle"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
