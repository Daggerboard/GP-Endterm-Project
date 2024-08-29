/////////////////////////////////////
// COURSERA GRAPHICS PROGRAMMING
/////////////////////////////////////
var video;
var button;
var snapshotTaken = false
var snapshot
var drawOnce = false

var image_width = 160
var image_height = 120
var snapshot_x = 50
var snapshot_y = 50
var x_modifier = image_width + 20
var y_modifier = image_height + 40
var button_x
var button_y 

var red_threshold_slider
var green_threshold_slider
var blue_threshold_slider
var channel1_slider
var channel2_slider

var classifier = objectdetect.frontalface
var scaleFactor = 1.2
var detector
var faceImg
var faces

var frame = 0
var redraw = false

var toggleMode

function setup() 
{
    background(255);
    createCanvas(1000, 800);
    button_x = width/2+100
    button_y = 100
    // pixelDensity(1);
    
    snapshot = createImage(image_width,image_height)
    video = createCapture(VIDEO);
    video.hide();
    button = createButton("Snapshot")
    button.mouseClicked(takeSnapshot)
    button.size(100,50)
    button.position(button_x,button_y)
    //buffer = createImage(image_width,image_height)
    red_threshold_slider = createSlider(0,255,125)
    red_threshold_slider.position(snapshot_x ,snapshot_y+2*(y_modifier)+image_height)
    green_threshold_slider = createSlider(0,255,125)
    green_threshold_slider.position(snapshot_x+x_modifier,snapshot_y + 2*(y_modifier)+image_height)
    blue_threshold_slider = createSlider(0,255,125)
    blue_threshold_slider.position(snapshot_x+(2*x_modifier),snapshot_y + 2*(y_modifier)+image_height)
    channel1_slider = createSlider(0,255,125)
    channel1_slider.position(snapshot_x+x_modifier,snapshot_y + 4*(y_modifier)+image_height)
    channel2_slider = createSlider(0,255,125)
    channel2_slider.position(snapshot_x+2*x_modifier,snapshot_y + 4*(y_modifier)+image_height)

    faceImg = createImage(image_width,image_height)
    detector = new objectdetect.detector(image_width,image_height,scaleFactor,classifier)
    drawTextCaptions()
}

////////////////////////////////////
function draw() 
{
    // translate(width,0)
    // scale(-1,1)

    redrawSliderVal()

    image(video, snapshot_x, snapshot_y,image_width,image_height,true);
    
    // faceDetection(video)
    switch(toggleMode)
    {
        case 2:
            faceDetection(video,2)
            break
        case 3:
            faceDetection(video,3)
            break
        case 5:
            faceDetection(video,5)
            break
    }

    if(snapshotTaken)
    {   
        frame += 1
        if(frame == 120)
        {
            frame = 0
            redraw = true
        }
        if(drawOnce)
        {
            //base snapshot
            image(snapshot,snapshot_x+x_modifier,snapshot_y,image_width,image_height,true)
            
            //greyscale + brightness
            greyscale(snapshot,true)
            
            //rgb channel
            channelFilter(snapshot,"RED",snapshot_x,snapshot_y + y_modifier,true)
            channelFilter(snapshot,"GREEN",snapshot_x + x_modifier,snapshot_y + y_modifier,true)
            channelFilter(snapshot,"BLUE",snapshot_x + 2*(x_modifier),snapshot_y + y_modifier,true)

            //base snapshot re
            image(snapshot,snapshot_x,snapshot_y+3*y_modifier,image_width,image_height,true)

            //color space swaps
            rgbToCMY(snapshot,snapshot_x + x_modifier,snapshot_y+3*y_modifier,true)
            rgbToHSV(snapshot,snapshot_x + 2*x_modifier,snapshot_y+3*y_modifier,true)


            drawOnce = false
        }
        
        if(redraw)
        {
            //rgb thresholding
            var buffer = channelFilter(snapshot,"RED",0,0,false)
            buffer = threshold(buffer,red_threshold_slider,snapshot_x,snapshot_y + 2*y_modifier,true)
            var buffer = channelFilter(snapshot,"GREEN",0,0,false)
            buffer = threshold(buffer,green_threshold_slider,snapshot_x+x_modifier,snapshot_y + 2*y_modifier,true)
            var buffer = channelFilter(snapshot,"BLUE",0,0,false)
            buffer = threshold(buffer,blue_threshold_slider,snapshot_x+2*x_modifier,snapshot_y + 2*y_modifier,true)
            
            //space thresholding
            var buffer = rgbToCMY(snapshot,0,0,false)
            buffer = threshold(buffer,channel1_slider,snapshot_x+x_modifier,snapshot_y+4*y_modifier,true)
            var buffer = rgbToHSV(snapshot,0,0,false)
            buffer = threshold(buffer,channel2_slider,snapshot_x+2*x_modifier,snapshot_y+4*y_modifier,true)

            redraw = false
        }

        
        // snapshotTaken = false
    }
}

function keyPressed()
{
    switch(keyCode)
    {       
        case 49:
            toggleMode = 1
            push()
            fill(255)
            video = createCapture(VIDEO)
            video.hide()
            rect(snapshot_x,snapshot_y+4*y_modifier,image_width,image_height)
            pop()
            break
        case 50:
            toggleMode = 2
            break
        case 51:
            toggleMode = 3
            break
        case 52:
            toggleMode = 4
            break
        case 53:
            toggleMode = 5
            break
    }
}

function takeSnapshot()
{
    snapshotTaken = true
    drawOnce = true
    snapshot = video.get()
    redraw = true
    frame = 0
    video = createCapture(VIDEO)
    video.hide()
}

function copy_image(snapshot,buffer)
{
    
    snapshot.loadPixels()
    buffer.loadPixels()
    for(var y = 0;y < buffer.height;y++)
    {
        for(var x = 0;x < buffer.width;x++)
        {
            var pixelIndex = ((buffer.width * y) + x) * 4
            buffer.pixels[pixelIndex + 0 ] = snapshot.pixels[pixelIndex + 0]
            buffer.pixels[pixelIndex + 1 ] = snapshot.pixels[pixelIndex + 1]
            buffer.pixels[pixelIndex + 2 ] = snapshot.pixels[pixelIndex + 2]
            buffer.pixels[pixelIndex + 3 ] = snapshot.pixels[pixelIndex + 3]
        }
    }
    buffer.updatePixels()
    return buffer
}

function greyscale(snapshot,display)
{
    push()
    var buffer = createImage(snapshot.width,snapshot.height)
    buffer = copy_image(snapshot,buffer)
    buffer.loadPixels()
    
    for(var y = 0;y < buffer.height;y++)
    {
        for(var x = 0;x < buffer.width;x++)
        {
            var pixelIndex = ((buffer.width * y) + x) * 4
            
            var pixelRed = buffer.pixels[pixelIndex + 0]
            var pixelGreen = buffer.pixels[pixelIndex + 1]
            var pixelBlue = buffer.pixels[pixelIndex + 2]
            var pixelAlpha = buffer.pixels[pixelIndex + 3]
            
            var ave = (pixelRed + pixelBlue + pixelGreen) / 3
            buffer.pixels[pixelIndex + 0] = ave
            buffer.pixels[pixelIndex + 1] = ave
            buffer.pixels[pixelIndex + 2] = ave
        }
    }
    buffer.updatePixels()
    if(display)
    {
        image(buffer,snapshot_x + 2*x_modifier,snapshot_y,image_width,image_height,true)
    }
    else
    {
        return buffer
    }
    
    pop()
    
}

function channelFilter(snapshot,type,position_x,position_y,display)
{
    var buffer = createImage(snapshot.width,snapshot.height)
    buffer = copy_image(snapshot,buffer)
    buffer.loadPixels()
    
    for(var y = 0;y < snapshot.height;y++)
    {
        for(var x = 0;x < snapshot.width;x++)
        {
            var pixelIndex = ((snapshot.width * y) + x) * 4
            buffer.pixels[pixelIndex + 0 ] = snapshot.pixels[pixelIndex + 0]
            buffer.pixels[pixelIndex + 1 ] = snapshot.pixels[pixelIndex + 1]
            buffer.pixels[pixelIndex + 2 ] = snapshot.pixels[pixelIndex + 2]
            buffer.pixels[pixelIndex + 3 ] = snapshot.pixels[pixelIndex + 3]
            if(type == "RED")
            {
                buffer.pixels[pixelIndex + 1] = 0
                buffer.pixels[pixelIndex + 2] = 0
            }
            else if (type == "GREEN")
            {
                buffer.pixels[pixelIndex + 0] = 0
                buffer.pixels[pixelIndex + 2] = 0
            }
            else if(type == "BLUE")
            {
                buffer.pixels[pixelIndex + 0] = 0
                buffer.pixels[pixelIndex + 1] = 0
            }
            
        }
    }
    buffer.updatePixels()
    if(display)
    {
        image(buffer,position_x,position_y,image_width,image_height)
    }
    else
    {
        return buffer
    }
    
}

function threshold(buffer,slider,position_x,position_y,display)
{
    push()

    buffer.loadPixels()
    for(var y = 0;y < buffer.height;y++)
    {
        for(var x = 0;x < buffer.width;x++)
        {
            var pixelIndex = ((buffer.width * y) + x) * 4
            
            var pixelRed = buffer.pixels[pixelIndex + 0]
            var pixelGreen = buffer.pixels[pixelIndex + 1]
            var pixelBlue = buffer.pixels[pixelIndex + 2]
            var pixelAlpha = buffer.pixels[pixelIndex + 3]
            
            var ave = (pixelRed + pixelBlue + pixelGreen) / 3
            if(ave > slider.value())
            {
                buffer.pixels[pixelIndex + 0] = 255
                buffer.pixels[pixelIndex + 1] = 255
                buffer.pixels[pixelIndex + 2] = 255
            }
            else
            {
                buffer.pixels[pixelIndex + 0] = 0
                buffer.pixels[pixelIndex + 1] = 0
                buffer.pixels[pixelIndex + 2] = 0
            }
        }
    }
    buffer.updatePixels()
    pop()
    if(display)
    {
        image(buffer,position_x,position_y,image_width,image_height,true)
    }
    else
    {
        return buffer
    }
}

function rgbToCMY(snapshot,position_x,position_y,display)
{
    var buffer = createImage(snapshot.width,snapshot.height)
    buffer = copy_image(snapshot,buffer)
    buffer.loadPixels()
    for(var y = 0;y < buffer.height;y++)
    {
        for(var x = 0;x < buffer.width;x++)
        {
            var pixelIndex = ((buffer.width * y) + x) * 4
            
            var pixelRed = buffer.pixels[pixelIndex + 0]
            var pixelGreen = buffer.pixels[pixelIndex + 1]
            var pixelBlue = buffer.pixels[pixelIndex + 2]
            var pixelAlpha = buffer.pixels[pixelIndex + 3]
            
            buffer.pixels[pixelIndex + 0 ] = 255 - pixelRed
            buffer.pixels[pixelIndex + 1 ] = 255 - pixelGreen
            buffer.pixels[pixelIndex + 2 ] = 255 - pixelBlue
        }
    }
    buffer.updatePixels()
    if(display)
    {
        image(buffer,position_x,position_y,image_width,image_height,true)
    }
    else
    {
        return buffer
    }

}

function rgbToHSV(snapshot,position_x,position_y,display)
{
    var buffer = createImage(snapshot.width,snapshot.height)
    buffer = copy_image(snapshot,buffer)
    buffer.loadPixels()
    for(var y = 0;y < buffer.height;y++)
    {
        for(var x = 0;x < buffer.width;x++)
        {
            var pixelIndex = ((buffer.width * y) + x) * 4
            
            var pixelRed = buffer.pixels[pixelIndex + 0]
            var pixelGreen = buffer.pixels[pixelIndex + 1]
            var pixelBlue = buffer.pixels[pixelIndex + 2]
            var pixelAlpha = buffer.pixels[pixelIndex + 3]
            
            var value = Math.max(pixelRed,pixelGreen,pixelBlue)
            var min = Math.min(pixelRed,pixelGreen,pixelBlue)
            var saturation = (value - min) / value
            var r1 = (value - pixelRed)/(value - min)
            var g1 = (value - pixelGreen)/(value - min)
            var b1 = (value - pixelBlue)/(value - min)
            var hue
            if(saturation == 0)
            {
                hue = 0
            }
            else if(pixelRed == max && pixelGreen == min)
            {
                hue = 5 + b1
            }
            else if(pixelRed == max && pixelGreen != min)
            {
                hue = 1 - g1
            }
            else if(pixelGreen == max && pixelBlue == min)
            {
                hue = r1 + 1
            }
            else if(pixelGreen == max && pixelBlue != min)
            {
                hue = 3 - b1
            }
            else if(pixelRed == max)
            {
                hue = 3 + g1
            }
            else
            {
                hue = 5 - r1
            }
            buffer.pixels[pixelIndex + 0 ] = hue * 60
            buffer.pixels[pixelIndex + 1 ] = saturation
            buffer.pixels[pixelIndex + 2 ] = value

        }
    }
    buffer.updatePixels()

    if(display)
    {
        image(buffer,position_x,position_y,snapshot.width,snapshot.height,true)
    }
    else
    {
        return buffer
    }
}

function faceDetection(video,mode)
{
    push()
    rect(snapshot_x,snapshot_y+4*y_modifier,image_width,image_height)
    
    image(video,snapshot_x,snapshot_y+4*y_modifier,image_width,image_height,true)
    var buffer = createImage(video.width,video.height)
    //faceImg.copy(video,snapshot_x,snapshot_y+4*y_modifier,image_width,image_height,snapshot_x,snapshot_y+4*y_modifier,image_width,image_height)
    buffer = copy_image(video,buffer)
    faces = detector.detect(buffer.canvas)
    strokeWeight(2)
    stroke(255)
    noFill()
    for (var i = 0;i<faces.length;i++)
    {
        var face = faces[i]
        if(face[4] > 4)
        {
            if(mode == 2)
            {
                rect(face[0]+snapshot_x,face[1]+snapshot_y+4*y_modifier,face[2],face[3])
            }
            if(mode == 3)
            {
                //console.log(pixelDensity())
                var detection = createImage(Math.round(face[2]),Math.round(face[3]))
                detection = get(face[0]+snapshot_x,face[1]+snapshot_y+4*y_modifier,Math.round(face[2]),Math.round(face[3]))
                detection = greyscale(detection,false)
                image(detection,face[0]+snapshot_x,face[1]+snapshot_y+4*y_modifier)
                //console.log(Math.round(face[2]),Math.round(face[3]))
                //rect(face[0]+snapshot_x,face[1]+snapshot_y+4*y_modifier,face[2],face[3])
                // var detection
                // detection.copy(face[0]+snapshot_x,face[1]+snapshot_y+4*y_modifier,face[2],face[3])
            }
            if(mode == 5)
            {
                var detection = createImage(Math.round(face[2]),Math.round(face[3]))
                detection = get(face[0]+snapshot_x,face[1]+snapshot_y+4*y_modifier,Math.round(face[2]),Math.round(face[3]))
                rgbToHSV(detection,face[0]+snapshot_x,face[1]+snapshot_y+4*y_modifier,true)
            }

        }
    }
    pop()
}

function drawTextCaptions()
{
    textFont('Callibri',15)

    text("Time passed:",width/2 + 100,200)

    text("Webcam Footage",snapshot_x,snapshot_y-10)
    text("Snapshot",snapshot_x+x_modifier,snapshot_y-10)
    text("Greyscaled + Brightness",snapshot_x + 2*x_modifier,snapshot_y-10)
    
    text("Red Channel",snapshot_x ,snapshot_y-10+y_modifier)
    text("Green Channel",snapshot_x + x_modifier,snapshot_y-10+y_modifier)
    text("Blue Channel",snapshot_x + 2*(x_modifier),snapshot_y-10+y_modifier)

    text("Red Threshold: ",snapshot_x ,snapshot_y-10+2*(y_modifier))
    text("Green Threshold: ",snapshot_x + x_modifier,snapshot_y-10+2*(y_modifier))
    text("Blue Threshold: ",snapshot_x + 2*(x_modifier),snapshot_y-10+2*(y_modifier))

    text("Snapshot",snapshot_x,snapshot_y-10+3*(y_modifier))
    text("Colour Space 1",snapshot_x + x_modifier,snapshot_y-10+3*(y_modifier))
    text("Colour Space 2",snapshot_x + 2*x_modifier,snapshot_y-10+3*(y_modifier))
    
    text("Face detection",snapshot_x,snapshot_y-10+4*(y_modifier))
    text("Space Threshold",snapshot_x + x_modifier,snapshot_y-10+4*(y_modifier))
    text("Space Threshold",snapshot_x + 2*x_modifier,snapshot_y-10+4*(y_modifier))

}

function redrawSliderVal()
{
    fill(255)
    noStroke()
    square(button_x+80,button_y+80,30)
    square(snapshot_x+96 ,snapshot_y-20-10+2*(y_modifier),30)
    square(snapshot_x + 110 + x_modifier ,snapshot_y-20-10+2*(y_modifier),30)
    square(snapshot_x + 100 + 2*x_modifier ,snapshot_y-20-10+2*(y_modifier),30)
    square(snapshot_x + 110 + x_modifier ,snapshot_y-20-10+4*(y_modifier),30)
    square(snapshot_x + 100 + 2*x_modifier ,snapshot_y-20-10+4*(y_modifier),30)
    fill(0)

    text(str(frame+2),width/2 + 180,200)
    text(str(red_threshold_slider.value()),snapshot_x+100 ,snapshot_y-10+2*(y_modifier))
    text(str(green_threshold_slider.value()),snapshot_x + 114 + x_modifier ,snapshot_y-10+2*(y_modifier))
    text(str(blue_threshold_slider.value()),snapshot_x + 104 + 2*x_modifier ,snapshot_y-10+2*(y_modifier))
    text(str(channel1_slider.value()),snapshot_x + 114 + x_modifier ,snapshot_y-10+4*(y_modifier))
    text(str(channel2_slider.value()),snapshot_x + 104 + 2*x_modifier ,snapshot_y-10+4*(y_modifier))
}