from PIL import Image

def generate_favicons():
    src = "Go-Online/public/VoiceSpreadlogo-transparent.png"
    im = Image.open(src)
    bbox = im.getbbox()
    cropped = im.crop(bbox)
    
    # Make a square canvas with small padding for maximum legibility in browser tabs
    w, h = cropped.size
    max_dim = max(w, h)
    padding = int(max_dim * 0.1) # 10% padding
    size = max_dim + padding * 2
    
    square_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    offset_x = padding + (max_dim - w) // 2
    offset_y = padding + (max_dim - h) // 2
    square_img.paste(cropped, (offset_x, offset_y), cropped)
    
    # Save app/icon.png (512x512)
    icon_512 = square_img.resize((512, 512), Image.Resampling.LANCZOS)
    icon_512.save("Go-Online/app/icon.png", "PNG")
    icon_512.save("Go-Online/public/icon.png", "PNG")
    print("Saved app/icon.png and public/icon.png")

    # Save app/apple-icon.png (180x180)
    apple_icon = square_img.resize((180, 180), Image.Resampling.LANCZOS)
    apple_icon.save("Go-Online/app/apple-icon.png", "PNG")
    apple_icon.save("Go-Online/public/apple-icon.png", "PNG")
    print("Saved app/apple-icon.png")

    # Save multi-size favicon.ico (16, 32, 48, 64)
    square_img.save(
        "Go-Online/app/favicon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64)]
    )
    square_img.save(
        "Go-Online/public/favicon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64)]
    )
    print("Saved app/favicon.ico and public/favicon.ico")

if __name__ == "__main__":
    generate_favicons()
