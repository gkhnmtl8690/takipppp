import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface AddClassModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddClassModal({ isOpen, onClose }: AddClassModalProps) {
  const [className, setClassName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!className.trim()) return;

    setIsLoading(true);
    try {
      await apiRequest("POST", "/api/classes", {
        name: className.trim(),
      });

      queryClient.invalidateQueries({ queryKey: ["/api/classes"] });
      toast({
        title: "Başarılı",
        description: `${className} sınıfı oluşturuldu`,
      });
      
      setClassName("");
      onClose();
    } catch (error) {
      toast({
        title: "Hata",
        description: "Sınıf oluşturulurken bir hata oluştu",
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
          <DialogTitle data-testid="text-add-class-title">Sınıf Ekle</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="class-name" className="block text-sm font-medium mb-2">
              Sınıf Adı
            </Label>
            <Input
              id="class-name"
              type="text"
              value={className}
              onChange={(e) => setClassName(e.target.value.toUpperCase())}
              className="w-full bg-dark-surface-2 border-gray-600 text-white focus:ring-primary focus:border-transparent"
              placeholder="ÖRN: 9-A"
              required
              data-testid="input-class-name"
            />
          </div>
          
          <Button
            type="submit"
            disabled={isLoading || !className.trim()}
            className="w-full btn-success py-3 font-semibold"
            data-testid="button-create-class"
          >
            {isLoading ? "Oluşturuluyor..." : "Sınıf Oluştur"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
