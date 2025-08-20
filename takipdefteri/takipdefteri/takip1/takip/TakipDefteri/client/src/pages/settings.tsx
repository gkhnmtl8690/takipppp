import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Save, Calendar, School as SchoolIcon, Plus, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { School } from "@shared/schema";

export default function Settings() {
  const [activeTab, setActiveTab] = useState<'school' | 'calendar'>('school');
  const [schoolName, setSchoolName] = useState("");
  const [newSchoolName, setNewSchoolName] = useState("");

  // 1. Dönem ayarları
  const [firstTermStart, setFirstTermStart] = useState("2025-09-08"); // 2025 yılını gösterir
  const [firstGradeEnd, setFirstGradeEnd] = useState("2025-11-07"); // 1. not için 2. kutu
  const [midtermBreakStart, setMidtermBreakStart] = useState("2025-11-10"); // Ara tatil başlangıç
  const [midtermBreakEnd, setMidtermBreakEnd] = useState("2025-11-16"); // Ara tatil bitiş
  const [secondGradeEnd, setSecondGradeEnd] = useState("2026-01-09"); // 2. not için 2. kutu, PDF çıktısı

  // 2. Dönem ayarları
  const [secondTermStart, setSecondTermStart] = useState("2026-02-02"); // 2. dönem 1. not başlangıç
  const [secondGradePdfEnd, setSecondGradePdfEnd] = useState("2026-04-10"); // 2. dönem 1. ders etkinlik katılım PDF kutusu
  const [secondMidtermBreakStart, setSecondMidtermBreakStart] = useState("2026-03-16"); // 2. ara tatil başlangıç
  const [secondMidtermBreakEnd, setSecondMidtermBreakEnd] = useState("2026-03-22"); // 2. ara tatil bitiş
  const [secondTermSecondGradeEnd, setSecondTermSecondGradeEnd] = useState("2026-06-12"); // 2. dönem 2. ders etkinlik katılım bitiş

  const { toast } = useToast();

  const handlePdfClick = (term: string, grade: string) => {
    // PDF kayıt için sınıf seçim modalına yönlendir
    window.location.href = '/#/'; // Ana sayfaya git ki sınıf seçebilsin
  };

  const handleCreateSchool = async () => {
    if (!newSchoolName.trim()) return;

    try {
      await apiRequest("POST", "/api/schools", {
        name: newSchoolName.trim().toUpperCase(),
      });

      queryClient.invalidateQueries({ queryKey: ["/api/schools"] });
      setNewSchoolName("");

      toast({
        title: "Başarılı",
        description: "Okul eklendi",
      });
    } catch (error) {
      toast({
        title: "Hata",
        description: "Okul eklenirken bir hata oluştu",
        variant: "destructive",
      });
    }
  };

  const { data: school, isLoading } = useQuery<School>({
    queryKey: ["/api/school"],
  });

  const { data: schools = [], isLoading: schoolsLoading } = useQuery({
    queryKey: ["/api/schools"],
  });

  useEffect(() => {
    if (school) {
      setSchoolName(school.name.toUpperCase() || "");
      // Mevcut verileri de başlangıç olarak alabiliriz ama kullanıcı yeni tarihler gireceği için başlangıç tarihleri varsayılan olarak ayarlanmıştır.
      // Eğer veritabanında okul bilgisi varsa, o bilgilere göre state'leri güncellemek daha doğru olabilir.
      // Şimdilik isteğe göre yeni başlangıç tarihlerini kullanıyoruz.
    }
  }, [school]);

  const handleSave = async () => {
    try {
      await apiRequest("POST", "/api/school", {
        name: schoolName,
        firstTermStart,
        firstGradeEnd,
        midtermBreakStart,
        midtermBreakEnd,
        secondGradeEnd, // Bu, 1. dönemin ikinci not bitişini temsil ediyor
        secondTermStart, // 2. dönemin ilk not başlangıcı
        thirdGradeEnd: secondGradePdfEnd, // 2. dönem 1. ders etkinlik katılım PDF bitişi
        summerBreakStart: secondMidtermBreakStart, // 2. ara tatil başlangıcı
        summerBreakEnd: secondMidtermBreakEnd, // 2. ara tatil bitiş
        fourthGradeEnd: secondTermSecondGradeEnd, // 2. dönem 2. ders etkinlik katılım bitiş
      });

      queryClient.invalidateQueries({ queryKey: ["/api/school"] });

      toast({
        title: "Başarılı",
        description: "Ayarlar kaydedildi",
      });
    } catch (error) {
      toast({
        title: "Hata",
        description: "Ayarlar kaydedilirken bir hata oluştu",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-bg text-white flex items-center justify-center">
        <div className="text-center">Yükleniyor...</div>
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
        <h1 className="text-xl font-bold" data-testid="text-settings-title">AYARLAR</h1>
      </header>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Sol Menü */}
        <div className="w-1/3 bg-dark-surface border-r border-gray-700">
          <div className="p-4 space-y-2">
            <Button
              variant={activeTab === 'school' ? 'default' : 'ghost'}
              className={`w-full justify-start ${activeTab === 'school' ? 'bg-primary text-white' : 'text-gray-300 hover:bg-dark-surface-2'}`}
              onClick={() => setActiveTab('school')}
            >
              <SchoolIcon className="h-4 w-4 mr-2" />
              OKUL BİLGİLERİ
            </Button>
            <Button
              variant={activeTab === 'calendar' ? 'default' : 'ghost'}
              className={`w-full justify-start ${activeTab === 'calendar' ? 'bg-primary text-white' : 'text-gray-300 hover:bg-dark-surface-2'}`}
              onClick={() => setActiveTab('calendar')}
            >
              <Calendar className="h-4 w-4 mr-2" />
              TAKİM AYARLARI
            </Button>
          </div>
        </div>

        {/* Sağ İçerik */}
        <div className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'school' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">OKUL BİLGİLERİ</h2>

              {/* Yeni Okul Ekleme */}
              <div className="bg-dark-surface rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">YENİ OKUL EKLE</h3>
                <div className="flex gap-3">
                  <Input
                    type="text"
                    value={newSchoolName}
                    onChange={(e) => setNewSchoolName(e.target.value.toUpperCase())}
                    className="flex-1 bg-dark-surface-2 border-gray-600 text-white focus:ring-primary focus:border-transparent"
                    placeholder="OKUL ADINI GİRİN..."
                    data-testid="input-new-school-name"
                    onKeyPress={(e) => e.key === 'Enter' && handleCreateSchool()}
                  />
                  <Button
                    onClick={handleCreateSchool}
                    disabled={!newSchoolName.trim()}
                    className="btn-success px-6"
                    data-testid="button-create-school"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    EKLE
                  </Button>
                </div>
              </div>

              {/* Mevcut Okullar */}
              <div className="bg-dark-surface rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">MEVCUT OKULLAR</h3>
                {schoolsLoading ? (
                  <div className="text-center py-4">YÜKLENİYOR...</div>
                ) : schools.length > 0 ? (
                  <div className="space-y-3">
                    {schools.map((school: any) => (
                      <div
                        key={school.id}
                        className="bg-dark-surface-2 rounded-lg p-4 flex justify-between items-center"
                      >
                        <div>
                          <h4 className="font-medium">{school.name}</h4>
                          <p className="text-gray-400 text-sm">
                            Oluşturulma: {new Date(school.createdAt).toLocaleDateString('tr-TR')}
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-400 border-red-400 hover:bg-red-400 hover:text-white"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-400">
                    <p>HENÜZ OKUL EKlenMEMİŞ</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'calendar' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">TAKİM AYARLARI</h2>

              {/* 1. Dönem Etkinlikler */}
              <div className="bg-dark-surface rounded-lg p-6">
                <h3 className="text-xl font-semibold mb-4 text-blue-400">1. DÖNEM</h3>

                <div className="space-y-4">
                  {/* 1. Not Kutuları */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="block text-sm font-medium mb-2">1. DÖNEM 1. DERS ETKİNLİK KATILIM BAŞLANGIÇ</Label>
                      <Input
                        type="date"
                        value={firstTermStart}
                        onChange={(e) => setFirstTermStart(e.target.value)}
                        className="w-full bg-dark-surface-2 border-gray-600 text-white"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium mb-2">1. DÖNEM 1. DERS ETKİNLİK KATILIM BİTİŞ (PDF KAYIT)</Label>
                      <Input
                        type="date"
                        value={firstGradeEnd}
                        onChange={(e) => setFirstGradeEnd(e.target.value)}
                        onClick={() => handlePdfClick('1', '1')}
                        className="w-full bg-dark-surface-2 border-gray-600 text-white cursor-pointer hover:bg-blue-900"
                        title="PDF çıktısı almak için tıklayın"
                      />
                    </div>
                  </div>

                  {/* Ara Tatil Kutuları */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="block text-sm font-medium mb-2">1. ARA TATİL BAŞLANGIÇ</Label>
                      <Input
                        type="date"
                        value={midtermBreakStart}
                        onChange={(e) => setMidtermBreakStart(e.target.value)}
                        className="w-full bg-dark-surface-2 border-gray-600 text-white"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium mb-2">1. ARA TATİL BİTİŞ</Label>
                      <Input
                        type="date"
                        value={midtermBreakEnd}
                        onChange={(e) => setMidtermBreakEnd(e.target.value)}
                        className="w-full bg-dark-surface-2 border-gray-600 text-white"
                      />
                    </div>
                  </div>

                  {/* 2. Not Kutuları (Ara Tatil Sonrası) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="block text-sm font-medium mb-2">1. DÖNEM 2. DERS ETKİNLİK KATILIM BAŞLANGIÇ</Label>
                      <Input
                        type="date"
                        value="2025-11-17"
                        onChange={(e) => setMidtermBreakEnd(e.target.value)}
                        className="w-full bg-dark-surface-2 border-gray-600 text-white"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium mb-2">1. DÖNEM 2. DERS ETKİNLİK KATILIM BİTİŞ (PDF KAYIT)</Label>
                      <Input
                        type="date"
                        value={secondGradeEnd}
                        onChange={(e) => setSecondGradeEnd(e.target.value)}
                        onClick={() => handlePdfClick('1', '2')}
                        className="w-full bg-dark-surface-2 border-gray-600 text-white cursor-pointer hover:bg-blue-900"
                        title="PDF çıktısı almak için tıklayın"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Dönem Etkinlikler */}
              <div className="bg-dark-surface rounded-lg p-6">
                <h3 className="text-xl font-semibold mb-4 text-green-400">2. DÖNEM</h3>

                <div className="space-y-4">
                  {/* 1. Not Kutuları */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="block text-sm font-medium mb-2">2. DÖNEM 1. DERS ETKİNLİK KATILIM BAŞLANGIÇ</Label>
                      <Input
                        type="date"
                        value={secondTermStart}
                        onChange={(e) => setSecondTermStart(e.target.value)}
                        className="w-full bg-dark-surface-2 border-gray-600 text-white"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium mb-2">2. DÖNEM 1. DERS ETKİNLİK KATILIM BİTİŞ (PDF KAYIT)</Label>
                      <Input
                        type="date"
                        value={secondGradePdfEnd}
                        onChange={(e) => setSecondGradePdfEnd(e.target.value)}
                        onClick={() => handlePdfClick('2', '1')}
                        className="w-full bg-dark-surface-2 border-gray-600 text-white cursor-pointer hover:bg-blue-900"
                        title="PDF çıktısı almak için tıklayın"
                      />
                    </div>
                  </div>

                  {/* 2. Ara Tatil Kutuları */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="block text-sm font-medium mb-2">2. ARA TATİL BAŞLANGIÇ</Label>
                      <Input
                        type="date"
                        value={secondMidtermBreakStart}
                        onChange={(e) => setSecondMidtermBreakStart(e.target.value)}
                        className="w-full bg-dark-surface-2 border-gray-600 text-white"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium mb-2">2. ARA TATİL BİTİŞ</Label>
                      <Input
                        type="date"
                        value={secondMidtermBreakEnd}
                        onChange={(e) => setSecondMidtermBreakEnd(e.target.value)}
                        className="w-full bg-dark-surface-2 border-gray-600 text-white"
                      />
                    </div>
                  </div>

                  {/* 2. Not Kutuları (Ara Tatil Sonrası) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="block text-sm font-medium mb-2">2. DÖNEM 2. DERS ETKİNLİK KATILIM BAŞLANGIÇ</Label>
                      <Input
                        type="date"
                        value="2026-04-13"
                        onChange={(e) => setSecondMidtermBreakEnd(e.target.value)}
                        className="w-full bg-dark-surface-2 border-gray-600 text-white"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium mb-2">2. DÖNEM 2. DERS ETKİNLİK KATILIM BİTİŞ (PDF KAYIT)</Label>
                      <Input
                        type="date"
                        value={secondTermSecondGradeEnd}
                        onChange={(e) => setSecondTermSecondGradeEnd(e.target.value)}
                        onClick={() => handlePdfClick('2', '2')}
                        className="w-full bg-dark-surface-2 border-gray-600 text-white cursor-pointer hover:bg-blue-900"
                        title="PDF çıktısı almak için tıklayın"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8">
            <Button
              onClick={handleSave}
              className="w-full btn-success py-3 font-semibold"
              data-testid="button-save-settings"
            >
              <Save className="h-4 w-4 mr-2" />
              AYARLARI KAYDET
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}