/////////////////////////////////////
// COURSERA GRAPHICS PROGRAMMING
/////////////////////////////////////
var video;
var button;
var snapshotTaken = false
// var buffer
var image_width = 160
var image_height = 120
var snapshot_x = 50
var snapshot_y = 50
var x_modifier = image_width + 20
var y_modifier = image_height + 40

function setup() {
    createCanvas(1000, 800);
    // pixelDensity(1);
    video = createCapture(VIDEO);
    video.hide();
    // button = createButton("Snapshot")
    // button.mouseClicked(takeSnapshot)
    // button.size(100,50)
    // button.position(width/2,0)
    //buffer = createImage(image_width,image_height)

}
////////////////////////////////////
function draw() {
    background(255);
    textFont('Callibri',15)

    // translate(width,0)
    // scale(-1,1)
    drawTextCaptions()
    base(video)
    greyscale(video)
    buffer = channelFilter(video,"RED")
    image(buffer,snapshot_x,snapshot_y + y_modifier,image_width,image_height,true)
    buffer = channelFilter(video,"GREEN")
    image(buffer,snapshot_x + x_modifier,snapshot_y + y_modifier,image_width,image_height,true)
    buffer = channelFilter(video,"BLUE")
    image(buffer,snapshot_x + 2*(x_modifier),snapshot_y + y_modifier,image_width,image_height,true)
    
    buffer = channelFilter(video,"RED")
    buffer = threshold(buffer)
}

// function takeSnapshot()
// {
//     snapshotTaken = true
//     buffer = video.get()
//     button.hide()
// }
function base(buffer)
{
    buffer.loadPixels()
    image(buffer, snapshot_x, snapshot_y,image_width,image_height,true);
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

function threshold(buffer)
{
    
    // image(buffer,snapshot_x,snapshot_y + 2*(y_modifier),image_width,image_height,true)
}

function drawTextCaptions()
{
    
    text("Webcam Footage",snapshot_x,snapshot_y-10)
    text("Greyscaled + Brightness",snapshot_x + x_modifier,snapshot_y-10)
    
    text("Red Channel",snapshot_x ,snapshot_y-10+y_modifier)
    text("Green Channel",snapshot_x + x_modifier,snapshot_y-10+y_modifier)
    text("Blue Channel",snapshot_x + 2*(x_modifier),snapshot_y-10+y_modifier)

    text("Red Threshold",snapshot_x ,snapshot_y-10+2*(y_modifier))
    text("Green Threshold",snapshot_x + x_modifier,snapshot_y-10+2*(y_modifier))
    text("Blue Threshold",snapshot_x + 2*(x_modifier),snapshot_y-10+2*(y_modifier))
    
}