import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { useEffect, useRef, useState } from "react";
import { createBrowserRouter, Outlet, RouterProvider } from "react-router";
import { Card } from "./components/ui/card";
import { useDropzone } from "react-dropzone";
import { cn } from "./lib/utils";
import { ImageIcon, Loader2, Upload } from "lucide-react";
import { serverUrl } from "./api/consts";
import ky from "ky";
import { Slider } from "@/components/ui/slider";
import { throttle } from "lodash";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppContent />,
    children: [
      //public route
      {
        path: "/",
        element: <Home />,
      },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

function AppContent() {
  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}

function Home() {
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [imgSize, setImgSize] = useState<{ width: number; height: number } | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".gif", ".webp"],
    },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      const file = acceptedFiles[0];
      setImage(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);

      const img = new Image();

      img.onload = () => {
        setImgSize({
          width: img.width,
          height: img.height,
        });
      };
      img.src = previewUrl;
    },
  });

  const [params, setParams] = useState({
    focal_lenght_x: 1700,
    focal_lenght_y: 1700,
    optical_center_x: 100,
    optical_center_y: 100,
    k1: -0.3,
    k2: 0.1,
    p1: 0,
    p2: 0,
    k3: 0,
  });

  const updateParam = (key: keyof typeof params, value: number[]) => {
    setParams((prev) => ({ ...prev, [key]: value[0] }));
  };

  const latestParams = useRef(params);
  latestParams.current = params;

  const throttledSendUpdate = useRef(
    throttle(async (image: File) => {
      try {
        const formData = new FormData();
        formData.append("file", image);

        for (const [key, val] of Object.entries(latestParams.current)) {
          formData.append(key, val.toString());
        }

        const blob = await ky.post(`${serverUrl}/lens-componsation`, { body: formData }).blob();

        const url = URL.createObjectURL(blob);
        setImagePreview(url);
      } catch (error) {
        console.error("Error analyzing image:", error);
      }
    }, 1000)
  );

  useEffect(() => {
    if (image) {
      throttledSendUpdate.current(image);
    }
  }, [params, image]);

  return (
    <div className="container mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Upload Image of the house</h2>

          <div
            {...getRootProps()}
            className={cn(
              "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors",
              isDragActive ? "border-primary bg-primary/5" : "border-gray-300 hover:border-primary",
              "min-h-[300px] flex flex-col items-center justify-center"
            )}
          >
            <input {...getInputProps()} />

            {imagePreview ? (
              <div className="space-y-4 w-full">
                <div className="relative w-full h-[400px] mx-auto">
                  <img
                    src={imagePreview || "/placeholder.svg"}
                    alt="Preview"
                    className="object-contain"
                  />
                </div>

                <Button
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImage(null);
                    setImagePreview(null);
                  }}
                  className="mt-2"
                >
                  Remove
                </Button>
              </div>
            ) : (
              <>
                <ImageIcon className="h-12 w-12 text-gray-400 mb-4" />
                <p className="text-lg mb-2">
                  {isDragActive ? "Drop the image here" : "Drag & drop an image here"}
                </p>
                <p className="text-sm text-muted-foreground mb-4">or click to select a file</p>
                <Button variant="outline" className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  Select Image
                </Button>
              </>
            )}
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-6">
          <ParamSlider
            label="focal_lenght_x"
            value={params.focal_lenght_x}
            min={500}
            max={2000}
            step={1}
            onChange={(v) => updateParam("focal_lenght_x", v)}
          />
          <ParamSlider
            label="focal_lenght_y"
            value={params.focal_lenght_y}
            min={500}
            max={2000}
            step={1}
            onChange={(v) => updateParam("focal_lenght_y", v)}
          />
          <ParamSlider
            label="optical_center_x"
            value={params.optical_center_x}
            min={0}
            max={imgSize ? imgSize.width / 2 : 100}
            step={1}
            onChange={(v) => updateParam("optical_center_x", v)}
          />
          <ParamSlider
            label="optical_center_y"
            value={params.optical_center_y}
            min={0}
            max={imgSize ? imgSize.height / 2 : 100}
            step={1}
            onChange={(v) => updateParam("optical_center_y", v)}
          />
          <ParamSlider
            label="k1"
            value={params.k1}
            min={-2}
            max={2}
            step={0.001}
            onChange={(v) => updateParam("k1", v)}
          />
          <ParamSlider
            label="k2"
            value={params.k2}
            min={-2}
            max={2}
            step={0.001}
            onChange={(v) => updateParam("k2", v)}
          />
          <ParamSlider
            label="p1"
            value={params.p1}
            min={-2}
            max={2}
            step={0.001}
            onChange={(v) => updateParam("p1", v)}
          />
          <ParamSlider
            label="p2"
            value={params.p2}
            min={-2}
            max={2}
            step={0.001}
            onChange={(v) => updateParam("p2", v)}
          />
          <ParamSlider
            label="k3"
            value={params.k3}
            min={-2}
            max={2}
            step={0.001}
            onChange={(v) => updateParam("k3", v)}
          />
        </div>
      </div>
      <div className="flex justify-end">
        <Button className="w-md mt-4" disabled={!image || isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Submit image
            </>
          ) : (
            "Analyze Image"
          )}
        </Button>
      </div>
    </div>
  );
}

function ParamSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number[]) => void;
}) {
  return (
    <div>
      <div className="flex justify-between mb-1 text-sm">
        <span>{label}</span>
        <Input
          type="number"
          value={value}
          onChange={(e) => {
            const newValue = parseFloat(e.target.value);
            if (!isNaN(newValue)) {
              onChange([newValue]);
            }
          }}
          className="w-24 text-right"
          min={min}
          max={max}
          step={step}
        ></Input>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        defaultValue={[value]}
        value={[value]}
        onValueChange={onChange}
      />
    </div>
  );
}

export default App;
