/////////////////////////////////////
// COURSERA GRAPHICS PROGRAMMING
/////////////////////////////////////
var video;
var button;
var snapshotTaken = false
//var buffer
var image_width = 160
var image_height = 120
var snapshot_x = 50
var snapshot_y = 50
var x_modifier = image_width + 20
var y_modifier = image_height + 40

var red_threshold_slider
var green_threshold_slider
var blue_threshold_slider

function setup() {
    createCanvas(1000, 800);
    // pixelDensity(1);
    video = createCapture(VIDEO);
    video.hide();
    button = createButton("Snapshot")
    button.mouseClicked(takeSnapshot)
    button.size(100,50)
    button.position(width/2,0)
    //buffer = createImage(image_width,image_height)
    red_threshold_slider = createSlider(0,255,125)
    red_threshold_slider.position(snapshot_x ,snapshot_y+2*(y_modifier)+image_height)
    green_threshold_slider = createSlider(0,255,125)
    green_threshold_slider.position(snapshot_x+x_modifier,snapshot_y + 2*(y_modifier)+image_height)
    blue_threshold_slider = createSlider(0,255,125)
    blue_threshold_slider.position(snapshot_x+(2*x_modifier),snapshot_y + 2*(y_modifier)+image_height)
}
////////////////////////////////////
function draw() {
    background(255);
    textFont('Callibri',15)

    // translate(width,0)
    // scale(-1,1)
    drawTextCaptions()
    if(snapshotTaken == false)
    {
        var webcam_capture = base(video)
        image(webcam_capture, snapshot_x, snapshot_y,image_width,image_height,true);
    }
    else
    {
        greyscale(video)

        buffer = channelFilter(buffer,"RED")
        image(buffer,snapshot_x,snapshot_y + y_modifier,image_width,image_height,true)
        buffer = channelFilter(buffer,"GREEN")
        image(buffer,snapshot_x + x_modifier,snapshot_y + y_modifier,image_width,image_height,true)
        buffer = channelFilter(buffer,"BLUE")
        image(buffer,snapshot_x + 2*(x_modifier),snapshot_y + y_modifier,image_width,image_height,true)
       
        buffer = channelFilter(buffer,"RED")
        buffer = threshold(buffer,red_threshold_slider)
        image(buffer,snapshot_x,snapshot_y + 2*(y_modifier),image_width,image_height,true)
        buffer = channelFilter(buffer,"GREEN")
        buffer = threshold(buffer,green_threshold_slider)
        image(buffer,snapshot_x + x_modifier,snapshot_y + 2*(y_modifier),image_width,image_height,true)
        buffer = channelFilter(buffer,"BLUE")
        buffer = threshold(buffer,blue_threshold_slider)
        image(buffer,snapshot_x + (2*x_modifier),snapshot_y + 2*(y_modifier),image_width,image_height,true)

        buffer = base(video)
        image(buffer, snapshot_x, snapshot_y + (3* y_modifier),image_width,image_height,true);
    }
}

function takeSnapshot()
{
    snapshotTaken = true
    buffer = video.get()
    button.hide()
}
function base(buffer)
{
    buffer.loadPixels()
    
    return buffer
}

function greyscale(buffer)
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
            buffer.pixels[pixelIndex + 0] = ave
            buffer.pixels[pixelIndex + 1] = ave
            buffer.pixels[pixelIndex + 2] = ave
        }
    }
    buffer.updatePixels()
    image(buffer,snapshot_x + x_modifier,snapshot_y,image_width,image_height,true)
    pop()
}

function channelFilter(buffer,type)
{
    push()
    buffer.loadPixels()
    for(var y = 0;y < buffer.height;y++)
    {
        for(var x = 0;x < buffer.width;x++)
        {
            var pixelIndex = ((buffer.width * y) + x) * 4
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
    pop()
    return buffer
}

function threshold(buffer,slider)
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
    return buffer
}

function drawTextCaptions()
{
    
    text("Webcam Footage",snapshot_x,snapshot_y-10)
    text("Greyscaled + Brightness",snapshot_x + x_modifier,snapshot_y-10)
    
    text("Red Channel",snapshot_x ,snapshot_y-10+y_modifier)
    text("Green Channel",snapshot_x + x_modifier,snapshot_y-10+y_modifier)
    text("Blue Channel",snapshot_x + 2*(x_modifier),snapshot_y-10+y_modifier)

    text("Red Threshold: "+str(red_threshold_slider.value()),snapshot_x ,snapshot_y-10+2*(y_modifier))
    text("Green Threshold: "+str(green_threshold_slider.value()),snapshot_x + x_modifier,snapshot_y-10+2*(y_modifier))
    text("Blue Threshold: "+str(blue_threshold_slider.value()),snapshot_x + 2*(x_modifier),snapshot_y-10+2*(y_modifier))
    
}