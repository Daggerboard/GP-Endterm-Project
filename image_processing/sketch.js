/*
Commentary

For the colour channels, I have used CMY and HSV conversions.

• Discuss your findings e.g. image thresholding using each colour channel
From what I gathered each image thresholding performs differently when given the same thresholding parameters because of the different colour values for the 2 different channels. 
In this project, I chose to do HSV and compared it to a random colour space which was CMY. Upon analysis the HSV channel would be better than the CMY channel since it managed to separate based on the light intensity(V).

• Also discuss your extension and why it is a unique idea
My extension is to use background subtraction to aid in object detection. How it works is that it will be performed on the video feed and any detection would be captured and saved in a folder for further use.
This idea is unique because I believe that the background subtraction can help optimize the object detection process by reducing the computation power needed. 
A model would require performing on every frame of a video by itself while background subtraction optimized would perform better on every frame in comparison.

• What problems have you faced and were you able to solve them?
The problems I faced during this project were performance issues and being limited in by p5.js when doing my extension. 

The first problem with performance is because there was a lot of images copying and thresholding done at every frame, 
I calculated that at best the time complexity was O(n*m) at best (n=width,m=height) per frame and doing those 60 times just to display 1 second worth of image thresholding which also affects the face detection performance. 
The face detection process itself is already inefficient hence, I decided to find a solution. 
My solution to this problem was to have a timer that would keep track of the frames that have passed and redraw only the thresholding every 2 seconds or depending on the time the user enters the text field.

The second problem is that due to the limitations of p5.js, I am unable to save images to a specific folder using save() due to restriction for browser security in p5.js. 
Since this is a matter of security, I am unable to find a workaround. 

• Were you on target to successfully complete your project? If not, how would you address the issue/s and do things differently?
I managed to successfully complete my project except for some restrictions on p5.js. For any issues faced, I would solve the issue by using Python instead of JavaScript and p5.js.

*/

//Initialising global var
var video;
var button;
var snapshotTaken = false
var snapshot
var drawOnce = false

//const var used to calculate image layout
var image_width = 160
var image_height = 120
var snapshot_x = 50
var snapshot_y = 50
var x_modifier = image_width + 20
var y_modifier = image_height + 40

//component variables
var button_x
var button_y 
var bgs_button
var timer_textField
var textField_button

var red_threshold_slider
var green_threshold_slider
var blue_threshold_slider
var channel1_slider
var channel2_slider
var bgs_slider
var bgs_detection_slider

//face detection var
var classifier = objectdetect.frontalface
var scaleFactor = 1.2
var detector
var faceImg
var faces

//timer variables
var frame = 0
var timer = 120
var redraw = false

//convolution matrix
var matrix = [
    [1/16,2/16,1/16],
    [2/16,4/16,2/16],
    [1/16,2/16,1/16]
]

//background subtraction variables
var bgs_toggle = false
var currImg
var backImg
var diffImg
var toggleMode = "NONE"


function setup() 
{
    background(255);
    createCanvas(1280, 800);

    //control buttons location
    button_x = 640
    button_y = snapshot_y + 2*(y_modifier)+image_height
    
    snapshot = createImage(image_width,image_height)
    video = createCapture(VIDEO);
    video.hide();

    //buttons init
    button = createButton("Snapshot")
    button.mouseClicked(takeSnapshot)
    button.size(100,50)
    button.position(button_x,button_y)

    bgs_button = createButton("Toggle")
    bgs_button.mouseClicked(toggleBGS)
    bgs_button.size(100,50)
    bgs_button.position(800,snapshot_y + 2*(y_modifier)+image_height)

    textField_button = createButton('Enter')
    textField_button.position(button_x+button.width+20,button_y-70)
    textField_button.mouseClicked(enterNewTimer)

    //sliders init
    red_threshold_slider = createSlider(0,255,25)
    red_threshold_slider.position(snapshot_x ,snapshot_y+2*(y_modifier)+image_height)
    green_threshold_slider = createSlider(0,255,25)
    green_threshold_slider.position(snapshot_x+x_modifier,snapshot_y + 2*(y_modifier)+image_height)
    blue_threshold_slider = createSlider(0,255,25)
    blue_threshold_slider.position(snapshot_x+(2*x_modifier),snapshot_y + 2*(y_modifier)+image_height)
    channel1_slider = createSlider(0,255,25)
    channel1_slider.position(snapshot_x+x_modifier,snapshot_y + 4*(y_modifier)+image_height)
    channel2_slider = createSlider(0,255,25)
    channel2_slider.position(snapshot_x+2*x_modifier,snapshot_y + 4*(y_modifier)+image_height)

    bgs_slider = createSlider(0,255,125)
    bgs_slider.position(640,snapshot_y + 2*(y_modifier)+image_height)    
    bgs_slider.hide()

    bgs_detection_slider = createSlider(0,10,1)
    bgs_detection_slider.position(640,snapshot_y + 2*(y_modifier)+image_height+100)
    bgs_detection_slider.hide()

    //textfield init
    timer_textField = createInput('0','number')
    timer_textField.attribute('placeholder','enter in sec')
    timer_textField.position(button_x,button_y-70)
    timer_textField.size(button.width)

    //face detection init
    faceImg = createImage(image_width,image_height)
    detector = new objectdetect.detector(image_width,image_height,scaleFactor,classifier)
    
    //draw text headers
    drawTextCaptions()
}

/**
Upon clicking the snapshot button, non threshold images would only be drawn once while threshold images would be drawn every x seconds if theres a timter
This is to reduce the lag which will occur and any unneccesarry redrawing of the non-threshold images
*/
function draw() 
{
    //if the bgs is toggled,show only the bgs
    if(bgs_toggle)
    {   
        backgroundSubtraction(video)
    }
    //else show the main functions
    else
    {
        //redraw the slider val to show the updated slider.val
        redrawSliderVal()

        //show the camera capture
        image(video, snapshot_x, snapshot_y,image_width,image_height,true);
        
        //handle the current face detection mode
        faceDetection(video,toggleMode)
        
        //if the snapshot has been taken
        if(snapshotTaken)
        {   
            frame += 1
            if(frame > timer)
            {
                frame = 0
                redraw = true
            }
            //draw the images only once to save time and power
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

                //base snapshot reshow
                image(snapshot,snapshot_x,snapshot_y+3*y_modifier,image_width,image_height,true)

                //color space swaps
                rgbToCMY(snapshot,snapshot_x + x_modifier,snapshot_y+3*y_modifier,true)
                rgbToHSV(snapshot,snapshot_x + 2*x_modifier,snapshot_y+3*y_modifier,true)

                //disable the bool so it only draw once per snapshot
                drawOnce = false
            }
            
            //redraw this every x seconds to show the updated image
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

                //disable the boolean to stop it from redrawing every frame
                redraw = false
            }

        }
    }   
}

/*
handles the face detection key toggle
the toggleMode is needed because the face detection needs to be drawn every frame
*/
function keyPressed()
{
    switch(keyCode)
    {   
        //1
        case 49:
            toggleMode = "NONE"
            push()
            fill(255)
            video = createCapture(VIDEO)
            video.hide()
            rect(snapshot_x,snapshot_y+4*y_modifier,image_width,image_height)
            pop()
            break
        //2
        case 50:
            toggleMode = "NORMAL"
            break
        //3
        case 51:
            toggleMode = "GREYSCALE"
            break
        //4
        case 52:
            toggleMode = "BLUR"
            break
        //5
        case 53:
            toggleMode = "HSV"
            break
        //6
        case 54:
            toggleMode = "PIXELATE"
            break
    }
}

//function that handles the snapshot button
function takeSnapshot()
{
    //setting the booleans
    snapshotTaken = true
    drawOnce = true
    redraw = true

    //writes the curr video capture to the snapshot
    snapshot = video.get()

    //inits/resets the frame var to 0 on new snapshot
    frame = 0
    
    //reinit the video capture to show the current capture for future re-snapshots
    video = createCapture(VIDEO)
    video.hide()
}

/**
This function is used to copy an image to a new variable
I used this over p5.js copy() as it was annoying to always paste the new image over the pre-existing image
p5.js doesnt have a built in function to only copy the image without the use of a destination location.
*/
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

//the greyscale function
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

            //increase the alpha by 20% and check if it goes over 255
            if (pixelAlpha * 1.2 > 255)
            {
                //if yes set the alpha to 255
                pixelAlpha = 255
            }
            else
            {
                pixelAlpha *= 1.2
            }
            
            var ave = (pixelRed + pixelBlue + pixelGreen) / 3
            buffer.pixels[pixelIndex + 0] = ave
            buffer.pixels[pixelIndex + 1] = ave
            buffer.pixels[pixelIndex + 2] = ave
            buffer.pixels[pixelIndex + 3] = pixelAlpha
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

/*
The channelFilter functions takes in extra arguments like type,position_x/y and display to improve code reusability
rather than creating a channel function for each colour.

snapshot - the image to convert
type - the colour channel to convert to (red,green,blue)
position_x/y - the x and y coord of the new image to display at.
display - a boolean that decides if the image should be displayed or returned

*/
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

            //if the filter type is to be red
            if(type == "RED")
            {
                buffer.pixels[pixelIndex + 1] = 0
                buffer.pixels[pixelIndex + 2] = 0
            }
            //if the filter type is to be green
            else if (type == "GREEN")
            {
                buffer.pixels[pixelIndex + 0] = 0
                buffer.pixels[pixelIndex + 2] = 0
            }
            //if the filter type is to be blue
            else if(type == "BLUE")
            {
                buffer.pixels[pixelIndex + 0] = 0
                buffer.pixels[pixelIndex + 1] = 0
            }
            
        }
    }
    buffer.updatePixels()

    //if the intent is to display
    if(display)
    {
        image(buffer,position_x,position_y,image_width,image_height)
    }
    else
    {
        return buffer
    }
    
}

/*
This function takes in extra arguments to improve code reusability especially since it will be called multiple times

buffer - image to be thresholded
slider - the slider that will be responsible for its threshold value
position_x/y - the x and y coord of the threshold image
display - boolean that decides if it should be displayed or returned

*/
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
            
            //get the average cell value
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

/*
This function converts the img from rgb to CMY. The formula is done by taking the values and subtracting it from 255 as per the formula in the pdf file

snapshot - image to convert
positon_x/y - coords to display converted image at
display - boolean deciding to show or return display

*/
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

/*
This function converts the image into HSV. The formula used is the same as the one described in the pdf

snapshot - image to convert
positon_x/y - coords to display converted image at
display - boolean deciding to show or return display

*/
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
        image(buffer,position_x,position_y,image_width,image_height,true)
    }
    else
    {
        return buffer
    }
}

/*
This function returns a blurred image using a 3x3 gaussian matrix

detection - image to blur

*/
function blurImage(detection)
{
    var buffer = createImage(detection.width,detection.height)
    buffer = copy_image(detection,buffer)
    buffer.loadPixels()
    for(var x = 0;x < buffer.height;x++)
    {
        for(var y = 0;y < buffer.width;y++)
        {
            var pixelIndex = ((buffer.width * y) + x) * 4
            
            var c = convolution(x,y,matrix,matrix.length,buffer)

            buffer.pixels[pixelIndex + 0 ] = c[0]
            buffer.pixels[pixelIndex + 1 ] = c[1]
            buffer.pixels[pixelIndex + 2 ] = c[2]
            buffer.pixels[pixelIndex + 3 ] = 255

        }
    }
    buffer.updatePixels()
    return buffer
}

/*
This function returns the new rgb value of a cell after being called in blurImage

x/y - coord of the pixel
matrix - the gaussian matrix used
matrixSize - the size of the matrix
buffer - the image that is being converted to get the pixel
*/
function convolution(x,y,matrix,matrixSize,buffer)
{
    var totalRed = 0
    var totalGreen = 0
    var totalBlue = 0

    var offset = floor(matrixSize/2)

    for(var i = 0;i < matrixSize;i++)
    {
        for(var j = 0;j < matrixSize;j++)
        {
            var yLoc = y + j - offset
            var xLoc = x + i - offset

            var index = ((buffer.width * yLoc) + xLoc) * 4

            index = constrain(index,0,buffer.pixels.length)

            totalRed += buffer.pixels[index + 0] * matrix[i][j]
            totalGreen += buffer.pixels[index + 1] * matrix[i][j] 
            totalBlue += buffer.pixels[index + 2] * matrix[i][j] 
        }
    }

    return [totalRed,totalGreen,totalBlue]
}

/*
This function pixelates the given image

detection - image to pixelate
face - the x,y,width,height of the image

*/
function pixelate(detection,face)
{
    var buffer = createImage(detection.width,detection.height)
    buffer = copy_image(detection,buffer)
    buffer.loadPixels()
    push()
    noStroke()
    for(var x = 0;x < buffer.width;x+=5)
    {
        for(var y = 0;y < buffer.height;y+=5)
        {
            var pixelIndex = ((buffer.width * y) + x) * 4

            var red = buffer.pixels[pixelIndex + 0]
            var green = buffer.pixels[pixelIndex + 1]
            var blue = buffer.pixels[pixelIndex + 2]
            var alpha = buffer.pixels[pixelIndex + 3]
            
            fill(red,green,blue,alpha)
            //add the face[0] and face[1] to offset to the actual image location
            square(x + snapshot_x+face[0],face[1]+y + snapshot_y+4*y_modifier,5)

        }
    }
    pop()
}

/*
This function handles the face detection and all of the alternative modes,
code is reused here as well

video - the video feed
mode - a string that decides which mode shall be shown
*/
function faceDetection(video,mode)
{
    //if nothing is to be shown return nothing
    if(mode=="NONE")
    {
        return 
    }
    push()
    
    image(video,snapshot_x,snapshot_y+4*y_modifier,image_width,image_height,true)
    var buffer = createImage(video.width,video.height)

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
            //get the detected image and copy it
            var detection = createImage(Math.round(face[2]),Math.round(face[3]))
            var detection_size = [Math.ceil((face[2]/10))*10,Math.ceil((face[3]/10))*10]
            detection = get(face[0]+snapshot_x,face[1]+snapshot_y+4*y_modifier,detection_size[0],detection_size[1])

            //perform different functions depending on the mode
            if(mode == "NORMAL")
            {
                rect(face[0]+snapshot_x,face[1]+snapshot_y+4*y_modifier,face[2],face[3])
            }
            if(mode == "GREYSCALE")
            {
                detection = greyscale(detection,false)
                image(detection,face[0]+snapshot_x,face[1]+snapshot_y+4*y_modifier)
            }
            if(mode == "BLUR")
            {
                detection = blurImage(detection)
                image(detection,face[0]+snapshot_x,face[1]+snapshot_y+4*y_modifier)
            }
            if(mode == "HSV")
            {
                detection = rgbToHSV(detection,0,0,false)
                image(detection,face[0]+snapshot_x,face[1]+snapshot_y+4*y_modifier)
            }
            if(mode == "PIXELATE")
            {
                //detection = pixelate(detection,face)
                pixelate(detection,face)
            }

        }
    }
    pop()
}

/*
This function handles the refresh timer
*/
function enterNewTimer()
{
    //if the intent is to have no timer
    if (timer_textField.value == 0)
    {
        timer = timer_textField.value()
    }
    else
    {
        // * 60 because 1 second is 60 frames
        timer = timer_textField.value() * 60
    }
}

/*
This function performs background substraction on the video feed,
the xtra feature in the project

video - the current video feed

*/
function backgroundSubtraction(video)
{
    push()

    // draw the UI components such as slider values and the text header
    // a white strokeless rect is drawn before the text so the text wouldnt appear weird as it draws over itself
    noStroke()
    rect(640,snapshot_y + 2*(y_modifier)+image_height+35,120,20)
    text("BGS Threshold "+bgs_slider.value(),640,snapshot_y + 2*(y_modifier)+image_height+50)

    rect(640,snapshot_y + 2*(y_modifier)+image_height+130,130,20)
    text("Detection Threshold "+bgs_detection_slider.value(),640,snapshot_y + 2*(y_modifier)+image_height+140)
    fill(0)

    //draw a white rect over where the detection loc will be
    rect(video.width,0,video.width,video.height)
    
    //show the video cap
    image(video, 0, 0);

    //init the curr img
    currImg = createImage(video.width, video.height)
    currImg = copy_image(video,currImg)
    //currImg.copy(video, 0, 0, video.width, video.height, 0, 0, video.width, video.height);

    //init the diff img
    diffImg = createImage(video.width, video.height);
    diffImg.loadPixels();

    //get the threshold to compare the pixels at
    var bgs_threshold = bgs_slider.value();

    // variables that will get the total amount of pixels and the number of detected pixels
    var totalPixels = 0
    var detectedPixels = 0
    
    //if the current cycle is on the 2nd frame where there is a backlog
    if (typeof backImg !== 'undefined') 
    {
        backImg.loadPixels();
        currImg.loadPixels();
        for (var x = 0; x < currImg.width; x += 1) 
        {
            for (var y = 0; y < currImg.height; y += 1) 
            {
                totalFrames += 1
                var index = (x + (y * currImg.width)) * 4;

                //get the curr img pixel val
                var redSource = currImg.pixels[index + 0];
                var greenSource = currImg.pixels[index + 1];
                var blueSource = currImg.pixels[index + 2];

                //get the previous img pixel val
                var redBack = backImg.pixels[index + 0];
                var greenBack = backImg.pixels[index + 1];
                var blueBack = backImg.pixels[index + 2];

                var d = dist(redSource, greenSource, blueSource, redBack, greenBack, blueBack);
                
                //if there is enough difference between both pixels from both frames
                //white pixels on a black background if detected
                if (d > bgs_threshold) 
                {
                    //draw the pixel white
                    detectedPixels += 1
                    diffImg.pixels[index + 0] = 255;
                    diffImg.pixels[index + 1] = 255;
                    diffImg.pixels[index + 2] = 255;
                    diffImg.pixels[index + 3] = 255;
                } 
                else 
                {
                    //draw the pixel black
                    diffImg.pixels[index + 0] = 0;
                    diffImg.pixels[index + 1] = 0;
                    diffImg.pixels[index + 2] = 0;
                    diffImg.pixels[index + 3] = 0;
                }
            }
        }
    }
    fill(255)
    
    //update the diff img to be displayed
    diffImg.updatePixels();
    image(diffImg, video.width, 0);

    //init/reinit the previous frame for the next iter
    backImg = createImage(video.width, video.height);
    backImg = copy_image(currImg,backImg)

    var percentage = (detectedPixels/totalPixels)*100
    if(percentage > bgs_detection_slider.value())
    {
        push()
        
        fill(255)
    
        rect(640,snapshot_y + 2*(y_modifier)+image_height+65,170,50)
        fill(0)
        stroke(1,1)
        
        text("Movement Detected ",640,snapshot_y + 2*(y_modifier)+image_height+75)
        text("Last Capture Percentage "+Math.round(percentage*100)/100,640,snapshot_y + 2*(y_modifier)+image_height+90)
        
        pop()
    }
    else
    {
        noStroke()
        fill(255)

        rect(640,snapshot_y + 2*(y_modifier)+image_height+65,170,15)
    }

    pop()
}

/*
This functions handles the canvas state on to show the main functions or the extra features

*/
function toggleBGS()
{
    //if the intent is to show the bgs
    if(bgs_toggle == false)
    {
        bgs_toggle = true
        
        //repaint the background white once for blank canvas
        background(255);

        //set all the visibility for the widgets
        red_threshold_slider.hide()
        blue_threshold_slider.hide()
        green_threshold_slider.hide()
        channel1_slider.hide()
        channel2_slider.hide()
        button.hide()
        textField_button.hide()
        timer_textField.hide()
        bgs_slider.show()
        bgs_detection_slider.show()
    }
    //if the intent is to show the main functions
    else
    {
        //repaint the background white once for blank canvas
        background(255)
        
        //reinit the video cap
        video = createCapture(VIDEO)
        video.hide()

        //resets the var 
        bgs_toggle = false
        snapshotTaken = false
        frame = 0

        //redraw/show the widgets and headers
        drawTextCaptions()
        red_threshold_slider.show()
        blue_threshold_slider.show()
        green_threshold_slider.show()
        channel1_slider.show()
        channel2_slider.show()
        button.show()
        textField_button.show()
        timer_textField.show()
        bgs_slider.hide()
        bgs_detection_slider.hide()
    }
}

//helper functions//
function distSquared(x1, y1, z1, x2, y2, z2)
{
    var d = (x2-x1)*(x2-x1) + (y2-y1)*(y2-y1) + (z2-z1)*(z2-z1);
    return d;
}

//draw the header texts
function drawTextCaptions()
{
    push()
    fill(0)
    textFont('Callibri',15)

    text("Use the timer to draw every x seconds if there are performance issues\nSet Timer to 0 to draw every frame. Default Timer is 2 seconds",button_x,button_y-140)
    text("Time passed:",button_x,button_y-100)
    text("Enter new refresh timer",button_x,button_y-80)
    text("Face detection Controls",button_x,button_y+button.height+50)
    text("1 - No face detection",button_x,button_y+button.height+70)
    text("2 - Run normal face detection",button_x,button_y+button.height+90)
    text("3 - Run greyscaled detection",button_x,button_y+button.height+110)
    text("4 - Run blur detection",button_x,button_y+button.height+130)
    text("5 - Run colourspace detection",button_x,button_y+button.height+150)
    text("6 - Run pixelate detection",button_x,button_y+button.height+170)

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

    pop()
}

function redrawSliderVal()
{
    push()
    fill(255)
    noStroke()
    
    //draw a white background behind the value
    rect(button_x+button.width-10,button_y-115,40,20)
    square(snapshot_x+96 ,snapshot_y-20-10+2*(y_modifier),30)
    square(snapshot_x + 110 + x_modifier ,snapshot_y-20-10+2*(y_modifier),30)
    square(snapshot_x + 100 + 2*x_modifier ,snapshot_y-20-10+2*(y_modifier),30)
    square(snapshot_x + 110 + x_modifier ,snapshot_y-20-10+4*(y_modifier),30)
    square(snapshot_x + 100 + 2*x_modifier ,snapshot_y-20-10+4*(y_modifier),30)
    
    //draw the number vals
    fill(0)
    text(str(Math.round((frame+2)/60)) + " secs",button_x+button.width-10,button_y-100)
    text(str(red_threshold_slider.value()),snapshot_x+100 ,snapshot_y-10+2*(y_modifier))
    text(str(green_threshold_slider.value()),snapshot_x + 114 + x_modifier ,snapshot_y-10+2*(y_modifier))
    text(str(blue_threshold_slider.value()),snapshot_x + 104 + 2*x_modifier ,snapshot_y-10+2*(y_modifier))
    text(str(channel1_slider.value()),snapshot_x + 114 + x_modifier ,snapshot_y-10+4*(y_modifier))
    text(str(channel2_slider.value()),snapshot_x + 104 + 2*x_modifier ,snapshot_y-10+4*(y_modifier))
    pop()
}