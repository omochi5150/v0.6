$ErrorActionPreference = 'Stop'
$destination = Join-Path $PSScriptRoot '../models'
New-Item -ItemType Directory -Force -Path $destination | Out-Null
$base = 'https://huggingface.co/onnx-community/sam2.1-hiera-tiny-ONNX/resolve/main/onnx'
$files = @(
 @('encoder.onnx',"$base/vision_encoder.onnx",'4F30AACD3AAEFBCA81A0B7FE4C1FC96345570EA0A6F80CED599493D1B3BE2E8C'),
 @('decoder.onnx',"$base/prompt_encoder_mask_decoder.onnx",'874414704C5D686DB7D206A35F6E15D26563D50C8C4468FCCC6739BD7E491DCF'),
 @('vision_encoder.onnx_data',"$base/vision_encoder.onnx_data",'E83DF9866A5AFE68EA7F0F721F18F65137FC3ACBF0DA1C74E946D363E09C69CC'),
 @('prompt_encoder_mask_decoder.onnx_data',"$base/prompt_encoder_mask_decoder.onnx_data",'E9874D900DD4134ED60EAB1E97910327C2419E0B2954485D8FD6E7F1A1470F47'),
 @('lama.onnx','https://huggingface.co/Carve/LaMa-ONNX/resolve/main/lama.onnx','351E481E287F345B7FBFD026068CFB9EC0C7F24B440E6501458EBE54A833D1A1')
)
foreach ($entry in $files) {
 $path = Join-Path $destination $entry[0]
 if (-not (Test-Path -LiteralPath $path)) {
  Invoke-WebRequest -Uri $entry[1] -OutFile "$path.partial"
  if ((Get-FileHash -LiteralPath "$path.partial").Hash -ne $entry[2]) { throw "Unexpected model hash $path" }
  Move-Item -LiteralPath "$path.partial" -Destination $path
 }
 if ((Get-FileHash -LiteralPath $path).Hash -ne $entry[2]) { throw "Unexpected model hash $path" }
}
