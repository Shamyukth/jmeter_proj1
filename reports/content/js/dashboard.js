/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8965909090909091, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "GET CONFIRM ORDER"], "isController": false}, {"data": [0.995, 500, 1500, "LOGOUT-1"], "isController": false}, {"data": [0.995, 500, 1500, "HOME PAGE 2"], "isController": false}, {"data": [1.0, 500, 1500, "LOGIN GET PAGE"], "isController": false}, {"data": [0.645, 500, 1500, "LOGOUT"], "isController": false}, {"data": [0.995, 500, 1500, "LOGIN POST PAGE-1"], "isController": false}, {"data": [0.995, 500, 1500, "LOGOUT-0"], "isController": false}, {"data": [0.995, 500, 1500, "LOGIN POST PAGE-0"], "isController": false}, {"data": [0.99, 500, 1500, "GET PRODUCT"], "isController": false}, {"data": [0.975, 500, 1500, "ADD TO CART Transaction Controller"], "isController": true}, {"data": [0.99, 500, 1500, "LOGIN POST PAGE"], "isController": false}, {"data": [0.99, 500, 1500, "BROWSE Transaction Controller"], "isController": true}, {"data": [1.0, 500, 1500, "GET CATOGERY"], "isController": false}, {"data": [1.0, 500, 1500, "POST CONFIRM ORDER"], "isController": false}, {"data": [0.845, 500, 1500, "HOME PAGE"], "isController": false}, {"data": [0.83, 500, 1500, "HOME PAGE TRANSCATION Controller"], "isController": true}, {"data": [1.0, 500, 1500, "ADDITEMTOCART"], "isController": false}, {"data": [0.0, 500, 1500, "Test"], "isController": true}, {"data": [0.865, 500, 1500, "CHECKOUT Transaction Controller"], "isController": true}, {"data": [0.98, 500, 1500, "LOGIN Transaction Controller"], "isController": true}, {"data": [0.995, 500, 1500, "CART PAGE"], "isController": false}, {"data": [0.645, 500, 1500, "LOGOUT Transaction Controller"], "isController": true}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1500, 0, 0.0, 214.98733333333328, 133, 1548, 149.0, 443.0, 568.0, 645.99, 4.390959307516445, 17.440355793029205, 3.2045026634827334], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET CONFIRM ORDER", 100, 0, 0.0, 197.71999999999994, 138, 480, 151.0, 432.00000000000006, 444.95, 479.92999999999995, 0.3601137959595232, 1.9099148612211458, 0.21100417732003313], "isController": false}, {"data": ["LOGOUT-1", 100, 0, 0.0, 156.91, 134, 679, 144.0, 157.9, 164.95, 676.7499999999989, 0.36042400279689024, 1.7767777012877948, 0.2030904781384821], "isController": false}, {"data": ["HOME PAGE 2", 100, 0, 0.0, 158.47999999999993, 136, 654, 146.0, 162.8, 169.89999999999998, 652.039999999999, 0.361326501853605, 1.9985872133777525, 0.18489754587039942], "isController": false}, {"data": ["LOGIN GET PAGE", 100, 0, 0.0, 147.19000000000005, 136, 168, 145.0, 158.9, 162.89999999999998, 168.0, 0.36105905843018743, 1.443947104396616, 0.2076794779447074], "isController": false}, {"data": ["LOGOUT", 100, 0, 0.0, 506.0200000000001, 273, 1108, 562.0, 619.6, 645.75, 1106.109999999999, 0.35986886378603633, 1.8548709600221678, 0.40871825056949246], "isController": false}, {"data": ["LOGIN POST PAGE-1", 100, 0, 0.0, 149.43000000000004, 134, 567, 144.0, 156.9, 162.95, 563.009999999998, 0.36153028539200727, 1.8256573298457714, 0.22101363149941072], "isController": false}, {"data": ["LOGOUT-0", 100, 0, 0.0, 349.02, 137, 504, 420.5, 461.9, 470.95, 503.8499999999999, 0.3600606342108011, 0.08087299401219165, 0.20605032387454048], "isController": false}, {"data": ["LOGIN POST PAGE-0", 100, 0, 0.0, 153.82000000000002, 136, 508, 146.0, 158.9, 166.79999999999995, 507.4299999999997, 0.3615159085075539, 0.08119986226243886, 0.31350207690889437], "isController": false}, {"data": ["GET PRODUCT", 100, 0, 0.0, 161.0700000000001, 136, 1548, 146.0, 158.0, 163.0, 1534.209999999993, 0.36076597832518004, 1.5098901738170485, 0.21467337262976754], "isController": false}, {"data": ["ADD TO CART Transaction Controller", 100, 0, 0.0, 315.3999999999999, 267, 1347, 290.0, 324.70000000000005, 532.7999999999977, 1339.8399999999963, 0.3601877298447951, 3.6703833162844477, 0.4215075803758919], "isController": true}, {"data": ["LOGIN POST PAGE", 100, 0, 0.0, 303.4800000000001, 271, 1075, 290.0, 317.70000000000005, 329.79999999999995, 1070.1999999999975, 0.36133694670280037, 1.9058406729900632, 0.5342423215898826], "isController": false}, {"data": ["BROWSE Transaction Controller", 100, 0, 0.0, 308.75999999999976, 271, 1835, 291.0, 317.0, 325.0, 1820.0199999999923, 0.36135261510887556, 2.7684338955076644, 0.42922268196814317], "isController": true}, {"data": ["GET CATOGERY", 100, 0, 0.0, 147.68999999999997, 135, 287, 145.0, 159.0, 162.95, 285.8099999999994, 0.36108382922179216, 1.2551541895653995, 0.21404090267346465], "isController": false}, {"data": ["POST CONFIRM ORDER", 100, 0, 0.0, 183.33999999999997, 137, 473, 147.5, 420.6, 442.84999999999997, 472.95, 0.3606241683105118, 1.6650694021211911, 0.4201412429633209], "isController": false}, {"data": ["HOME PAGE", 100, 0, 0.0, 295.24000000000007, 133, 1245, 146.5, 624.0, 646.9, 1242.1899999999987, 0.360366853456819, 0.5109889367375988, 0.1882776041009748], "isController": false}, {"data": ["HOME PAGE TRANSCATION Controller", 100, 0, 0.0, 453.72, 270, 1524, 297.5, 787.3000000000001, 807.95, 1519.8599999999979, 0.35983519548046994, 2.5005734873427974, 0.3721342500134939], "isController": true}, {"data": ["ADDITEMTOCART", 100, 0, 0.0, 150.74, 133, 401, 145.0, 159.9, 164.95, 399.8499999999994, 0.36049676454153823, 1.7048821400890428, 0.21451317728329639], "isController": false}, {"data": ["Test", 100, 0, 0.0, 2415.630000000001, 2040, 6602, 2264.5, 2803.3, 2875.5999999999995, 6569.739999999983, 0.3573611026734184, 17.56410625440001, 2.977774205407588], "isController": true}, {"data": ["CHECKOUT Transaction Controller", 100, 0, 0.0, 381.0600000000001, 275, 904, 306.0, 593.9, 624.95, 901.3299999999986, 0.36021757141313354, 3.573657317144555, 0.6307325249450668], "isController": true}, {"data": ["LOGIN Transaction Controller", 100, 0, 0.0, 450.6700000000001, 407, 1222, 435.0, 478.5, 495.6499999999999, 1217.1799999999976, 0.36098085718514344, 3.3475968714691557, 0.7413503346292546], "isController": true}, {"data": ["CART PAGE", 100, 0, 0.0, 164.66, 133, 1061, 144.5, 160.70000000000002, 168.69999999999993, 1055.339999999997, 0.3604253018561903, 1.9682600468552893, 0.20731494413407822], "isController": false}, {"data": ["LOGOUT Transaction Controller", 100, 0, 0.0, 506.0200000000001, 273, 1108, 562.0, 619.6, 645.75, 1106.109999999999, 0.3599180826443901, 1.8551246486299717, 0.4087741505033454], "isController": true}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1500, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
