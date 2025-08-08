import React, { useState, useEffect } from 'react';
import {
  Button,
  TextField,
  Box,
  Typography,
  Paper,
  Divider,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  AppBar,
  Toolbar,
  IconButton,
  InputAdornment,
  Alert,
  CircularProgress,
  Autocomplete
} from '@mui/material';
import {
  FlightTakeoff,
  FlightLand,
  CalendarToday,
  Person,
  AirlineSeatReclineNormal as BusinessClass,
  Sort,
  Search,
  SwapHoriz,
  Warning,
  Flight,
  Close,
  Add
} from '@mui/icons-material';
import axios from 'axios';
import { useTheme, useMediaQuery } from '@mui/material';

const FlightSearch = () => {

  const airportData = [
    {
      code: 'LHR',
      name: 'London Heathrow',
      city: 'London',
      entityId: '27544008'
    },
    {
      code: 'JFK',
      name: 'John F. Kennedy',
      city: 'New York',
      entityId: '27537542'
    },
    {
      code: 'LAX',
      name: 'Los Angeles International',
      city: 'Los Angeles',
      entityId: '27543608'
    },
  ];
  const [params, setParams] = useState({
    origin: airportData[0],
    destination: airportData[1],
    date: '2025-08-15',
    returnDate: '2025-08-22',
    adults: 1,
    cabinClass: 'economy',
    sortBy: 'best',
    currency: 'USD',
    market: 'en-US',
    countryCode: 'US'
  });

  const [multiStopParams, setMultiStopParams] = useState([
    {
      origin: airportData[0],
      destination: airportData[1],
      date: '2025-08-15'
    },
    {
      origin: airportData[1],
      destination: airportData[0],
      date: '2025-08-22'
    }
  ]);

  const [response, setResponse] = useState(null);
  const [returnResponse, setReturnResponse] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [flightTabValue, setFlightTabValue] = useState(0);
  const [swapLocations, setSwapLocations] = useState(false);
  const [selectedOutbound, setSelectedOutbound] = useState(null);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const ApiCall = async () => {
    setLoading(true);
    setError(null);
    setResponse(null);
    setReturnResponse(null);
    setSelectedOutbound(null);
    setSelectedReturn(null);

    try {
      if (tabValue === 2) { 
        const options = {
          method: 'GET',
          url: 'https://sky-scrapper.p.rapidapi.com/api/v1/flights/searchFlightsMultiStops',
          params: {
            legs: JSON.stringify(multiStopParams.map(leg => ({
              origin: leg.origin.code,
              originEntityId: leg.origin.entityId,
              destination: leg.destination.code,
              destinationEntityId: leg.destination.entityId,
              date: leg.date
            }))),
            cabinClass: params.cabinClass,
            adults: params.adults,
            sortBy: params.sortBy,
            currency: params.currency,
            countryCode: params.countryCode,
            market: params.market
          },
          headers: {
            'x-rapidapi-key': 'd484659fdfmshe693591f449a73bp18a493jsn7ca7cc538c92',
            'x-rapidapi-host': 'sky-scrapper.p.rapidapi.com'
          }
        };

        const result = await axios.request(options);
        setResponse(result.data);
      } else {
        const outboundOptions = {
          method: 'GET',
          url: 'https://sky-scrapper.p.rapidapi.com/api/v2/flights/searchFlights',
          params: {
            originSkyId: params.origin.code,
            destinationSkyId: params.destination.code,
            originEntityId: params.origin.entityId,
            destinationEntityId: params.destination.entityId,
            date: params.date,
            adults: String(params.adults),
            cabinClass: params.cabinClass,
            sortBy: params.sortBy,
            currency: params.currency,
            market: params.market,
            countryCode: params.countryCode
          },
          headers: {
            'x-rapidapi-key': 'd484659fdfmshe693591f449a73bp18a493jsn7ca7cc538c92',
            'x-rapidapi-host': 'sky-scrapper.p.rapidapi.com'
          }
        };

        const outboundResult = await axios.request(outboundOptions);
        setResponse(outboundResult.data);

        if (tabValue === 0) {
          const returnOptions = {
            method: 'GET',
            url: 'https://sky-scrapper.p.rapidapi.com/api/v2/flights/searchFlights',
            params: {
              originSkyId: params.destination.code,
              destinationSkyId: params.origin.code,
              originEntityId: params.destination.entityId,
              destinationEntityId: params.origin.entityId,
              date: params.returnDate,
              adults: String(params.adults),
              cabinClass: params.cabinClass,
              sortBy: params.sortBy,
              currency: params.currency,
              market: params.market,
              countryCode: params.countryCode
            },
            headers: {
              'x-rapidapi-key': 'd484659fdfmshe693591f449a73bp18a493jsn7ca7cc538c92',
              'x-rapidapi-host': 'sky-scrapper.p.rapidapi.com'
            }
          };

          const returnResult = await axios.request(returnOptions);
          setReturnResponse(returnResult.data);
        }
      }
    } catch (err) {
      setError({
        message: err.message,
        response: err.response?.data,
        status: err.response?.status
      });
    } finally {
      setLoading(false);
    }
  };

  const handleParamChange = (e) => {
    const { name, value } = e.target;
    setParams(prev => ({ ...prev, [name]: value }));
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleFlightTabChange = (event, newValue) => {
    setFlightTabValue(newValue);
  };

  const formatCabinClass = (cabinClass) => {
    if (!cabinClass) return '';
    return cabinClass
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  useEffect(() => {
    if (response) {
      ApiCall();
    }
  }, [params.cabinClass]);

  const handleSwapLocations = () => {
    setParams(prev => ({
      ...prev,
      origin: prev.destination,
      destination: prev.origin
    }));
    setSwapLocations(!swapLocations);
  };

  const handleSelectFlight = (itinerary, isReturn = false) => {
    if (isReturn) {
      setSelectedReturn(itinerary);
    } else {
      setSelectedOutbound(itinerary);
    }
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const formatTime = (dateTime) => {
    const date = new Date(dateTime);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateStr) => {
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString('en-US', options);
  };

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minReturnDate = tomorrow.toISOString().split('T')[0];

  const getOptionLabel = (option) => {
    if (!option) return '';
    return `${option.city} (${option.code}) - ${option.name}`;
  };

  const renderAutocompleteInput = (params) => (
    <TextField
      {...params}
      label={params.label}
      margin="normal"
      size="small"
      InputProps={{
        ...params.InputProps,
        startAdornment: (
          <>
            <InputAdornment position="start">
              {params.InputProps.startAdornment}
            </InputAdornment>
            {params.InputProps.startAdornment}
          </>
        ),
      }}
    />
  );

  const MultiStopFlightLeg = ({ leg, index, onUpdate, onRemove, canRemove }) => {
    return (
      <Paper sx={{ p: 2, mb: 2, position: 'relative' }}>
        {canRemove && (
          <IconButton
            sx={{ position: 'absolute', top: 8, right: 8 }}
            onClick={() => onRemove(index)}
            size="small"
          >
            <Close fontSize="small" />
          </IconButton>
        )}
        <Typography variant="subtitle2" gutterBottom>
          Flight Leg {index + 1}
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', flexDirection: isMobile ? 'column' : 'row' }}>
          <Autocomplete
            options={airportData}
            getOptionLabel={getOptionLabel}
            renderInput={(params) => renderAutocompleteInput({ ...params, label: "From" })}
            value={leg.origin}
            onChange={(e, newValue) => {
              onUpdate(index, 'origin', newValue || { code: '', name: '', city: '', entityId: '' });
            }}
            sx={{ minWidth: 200, flex: 1 }}
          />
          <Autocomplete
            options={airportData}
            getOptionLabel={getOptionLabel}
            renderInput={(params) => renderAutocompleteInput({ ...params, label: "To" })}
            value={leg.destination}
            onChange={(e, newValue) => {
              onUpdate(index, 'destination', newValue || { code: '', name: '', city: '', entityId: '' });
            }}
            sx={{ minWidth: 200, flex: 1 }}
          />
          <TextField
            label="Date"
            type="date"
            value={leg.date}
            onChange={(e) => {
              if (index > 0) {
                const prevDate = new Date(multiStopParams[index - 1].date);
                const newDate = new Date(e.target.value);
                if (newDate < prevDate) {
                  setError({ message: 'Each flight leg must be after the previous one' });
                  return;
                }
              }
              onUpdate(index, 'date', e.target.value);
            }}
            margin="normal"
            size="small"
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 180, flexShrink: 0 }}
          />
        </Box>
      </Paper>
    );
  };

  const FlightLegDetail = ({ leg }) => {
    return (
      <Box sx={{
        p: 2,
        mb: 2,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="body2" fontWeight="bold">
            {leg.origin?.city || leg.origin?.displayCode} → {leg.destination?.city || leg.destination?.displayCode}
          </Typography>
          <Typography variant="body2">
            {formatDate(leg.departure)} • {formatDuration(leg.durationInMinutes)}
          </Typography>
        </Box>
        {leg.segments?.map((segment, segIndex) => (
          <Box key={`segment-${segIndex}`} sx={{
            display: 'flex',
            alignItems: 'center',
            mb: segIndex < leg.segments.length - 1 ? 2 : 0
          }}>
            <Avatar
              src={segment.marketingCarrier?.logoUrl}
              sx={{ width: 24, height: 24, mr: 1 }}
            />
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2">
                {segment.marketingCarrier?.name} {segment.flightNumber}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {formatTime(segment.departure)} - {formatTime(segment.arrival)}
              </Typography>
            </Box>
            <Typography variant="caption">
              {formatDuration(segment.durationInMinutes)}
            </Typography>
          </Box>
        ))}
      </Box>
    );
  };

  const FlightCard = ({ itinerary, isReturn = false, isSelected, onSelect }) => {
    const mobileStyles = {
      card: {
        flexDirection: 'column',
        justifyContent: 'center',
        p: 1,
        '&:hover': {
          boxShadow: 1,
          transform: 'none'
        }
      },
      airlineInfo: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        mb: 1
      },
      flightTimes: {
        flexDirection: 'column',
        gap: 1
      },
      priceSection: {
        textAlign: 'left',
        mt: 1,
        width: '100%'
      }
    };

    const desktopStyles = {
      card: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        p: 2,
        '&:hover': {
          boxShadow: 3,
          transform: 'translateY(-2px)'
        }
      },
      airlineInfo: {
        flexDirection: 'column',
        justifyContent: 'center',
        mb: 0
      },
      flightTimes: {
        flexDirection: 'row',
        gap: 0
      },
      priceSection: {
        textAlign: 'right',
        mt: 0,
        width: 'auto'
      }
    };
    const styles = isMobile ? mobileStyles : desktopStyles;

    return (
      <Card
        sx={{
          mb: 2,
          display: 'flex',
          alignItems: 'center',
          border: isSelected ? '2px solid' : '1px solid',
          borderColor: isSelected ? 'primary.main' : 'divider',
          backgroundColor: isSelected ? 'primary.light' : 'background.paper',
          transition: 'all 0.2s ease',
          cursor: 'pointer',
          padding: 0,
          ...styles.card
        }}
        onClick={() => onSelect(itinerary, isReturn)}
      >
        <CardContent sx={{
          width: '100%',
          padding: isMobile ? 0 : '16px !important'
        }}>
          <Grid container spacing={2} alignItems="center" sx={{ justifyContent: isMobile ? "center" : null, flexDirection: isMobile ? "column" : null }}>
            <Grid item xs={12} sm={3} sx={{
              display: 'flex',
              alignItems: 'center',
              ...styles.airlineInfo
            }}>
              <Avatar
                src={itinerary.legs?.[0]?.carriers?.marketing?.[0]?.logoUrl}
                sx={{ width: isMobile ? 32 : 40, height: isMobile ? 32 : 40 }}
              />
              <Box sx={{
                ml: isMobile ? 2 : 0,
                textAlign: isMobile ? 'left' : 'center'
              }}>
                <Typography variant="body2" fontWeight={isMobile ? 600 : 400}>
                  {itinerary.legs?.[0]?.carriers?.marketing?.[0]?.name}
                </Typography>
                <Typography variant="caption">
                  Flight {itinerary.legs?.[0]?.segments?.[0]?.flightNumber}
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} sm={5}>
              <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                ...styles.flightTimes
              }}>
                <Box sx={{ textAlign: isMobile ? 'left' : 'center' }}>
                  <Typography variant={isMobile ? "body1" : "h6"}>
                    {formatTime(itinerary.legs?.[0]?.departure)}
                  </Typography>
                  <Typography variant="body2">
                    {itinerary.legs?.[0]?.origin?.city || itinerary.legs?.[0]?.origin?.displayCode}
                  </Typography>
                </Box>

                <Box sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  my: isMobile ? 1 : 0
                }}>
                  <Typography variant="caption">
                    {formatDuration(itinerary.legs?.reduce((total, leg) => total + (leg?.durationInMinutes || 0), 0))}
                  </Typography>
                  <Divider sx={{
                    width: isMobile ? '100%' : '80px',
                    my: 1,
                    borderColor: isSelected ? 'primary.main' : 'divider'
                  }}>
                    <Flight fontSize="small" color={isSelected ? 'primary' : 'inherit'} />
                  </Divider>
                  <Typography variant="caption">
                    {itinerary.legs?.reduce((stops, leg) => stops + (leg?.stopCount || 0), 0)} stops
                    {itinerary.legs?.length > 1 && (
                      <span> • {itinerary.legs.length - 1} connection{itinerary.legs.length > 2 ? 's' : ''}</span>
                    )}
                  </Typography>
                </Box>

                <Box sx={{ textAlign: isMobile ? 'left' : 'center' }}>
                  <Typography variant={isMobile ? "body1" : "h6"}>
                    {formatTime(itinerary.legs?.[itinerary.legs?.length - 1]?.arrival)}
                  </Typography>
                  <Typography variant="body2">
                    {itinerary.legs?.[itinerary.legs?.length - 1]?.destination?.city || itinerary.legs?.[itinerary.legs?.length - 1]?.destination?.displayCode}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} sm={4} sx={{
              ...styles.priceSection,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}>
              <Typography variant={isMobile ? "body1" : "h5"} color="primary">
                {itinerary.price?.formatted}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {formatCabinClass(params.cabinClass)}
              </Typography>
              <Button
                variant={isSelected ? "contained" : "outlined"}
                size="small"
                sx={{
                  mt: 1,
                  width: isMobile ? '100%' : 'auto',
                  backgroundColor: isSelected ? 'primary.main' : 'transparent'
                }}
              >
                {isSelected ? 'Selected' : 'Select'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    );
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static" color="default" elevation={0}>
        <Toolbar>
          <Typography variant="h4" component="div" sx={{
            flexGrow: 1,
            color: '#1a73e8',
            fontWeight: 'bold',
            display: "flex",
            justifyContent: "center",
            py: 2
          }}>
            GFlight
          </Typography>
        </Toolbar>
      </AppBar>

      <Paper sx={{
        p: { xs: 2, md: 3 },
        maxWidth: 1200,
        margin: 'auto',
        mt: 2,
        mb: 4,
        borderRadius: 2,
        boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.08)'
      }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant={isMobile ? "fullWidth" : "standard"}
          centered={!isMobile}
          sx={{
            '& .MuiTabs-flexContainer': {
              gap: isMobile ? 0 : 1,
            },
            '& .MuiTab-root': {
              minWidth: isMobile ? 'auto' : undefined,
              padding: isMobile ? '12px 8px' : '12px 16px',
              fontSize: isMobile ? '0.75rem' : '0.875rem',
              '&.Mui-selected': {
                color: theme.palette.primary.main,
                fontWeight: 'bold',
              },
            },
            '& .MuiTabs-indicator': {
              height: isMobile ? 4 : 3,
              backgroundColor: theme.palette.primary.main,
            },
          }}
        >
          <Tab
            label={isMobile ? "Round" : "Round trip"}
            icon={isMobile ? <FlightTakeoff fontSize="small" /> : undefined}
            iconPosition="start"
          />
          <Tab
            label={isMobile ? "One-way" : "One-way"}
            icon={isMobile ? <FlightLand fontSize="small" /> : undefined}
            iconPosition="start"
          />
          <Tab
            label={isMobile ? "Multi" : "Multi-city"}
            icon={isMobile ? <Add fontSize="small" /> : undefined}
            iconPosition="start"
          />
        </Tabs>

        {tabValue !== 2 ? (
          <>
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              mt: 3,
              flexWrap: 'wrap',
              flexDirection: isMobile ? 'column' : 'row'
            }}>
              <Autocomplete
                options={airportData}
                getOptionLabel={(option) => `${option.city} (${option.code})`}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="From"
                    margin="normal"
                    size="small"
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <>
                          <InputAdornment position="start">
                            <FlightTakeoff color="action" />
                          </InputAdornment>
                          {params.InputProps.startAdornment}
                        </>
                      ),
                    }}
                  />
                )}
                value={params.origin}
                onChange={(e, newValue) => {
                  setParams(prev => ({
                    ...prev,
                    origin: newValue || { code: '', name: '', city: '' }
                  }));
                }}
                sx={{ minWidth: 200, flex: 1 }}
              />

              <IconButton
                onClick={handleSwapLocations}
                sx={{
                  mt: 1,
                  flexShrink: 0,
                  backgroundColor: 'action.hover',
                  '&:hover': {
                    backgroundColor: 'action.selected'
                  }
                }}
              >
                <SwapHoriz />
              </IconButton>

              <Autocomplete
                options={airportData}
                getOptionLabel={(option) => `${option.city} (${option.code})`}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="To"
                    margin="normal"
                    size="small"
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <>
                          <InputAdornment position="start">
                            <FlightLand color="action" />
                          </InputAdornment>
                          {params.InputProps.startAdornment}
                        </>
                      ),
                    }}
                  />
                )}
                value={params.destination}
                onChange={(e, newValue) => {
                  setParams(prev => ({
                    ...prev,
                    destination: newValue || { code: '', name: '', city: '' }
                  }));
                }}
                sx={{ minWidth: 200, flex: 1 }}
              />

              <TextField
                label="Departure"
                name="date"
                type="date"
                value={params.date}
                onChange={handleParamChange}
                margin="normal"
                size="small"
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarToday color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 180, flexShrink: 0 }}
              />

              {tabValue === 0 && (
                <TextField
                  label="Return"
                  name="returnDate"
                  type="date"
                  value={params.returnDate}
                  onChange={handleParamChange}
                  margin="normal"
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  inputProps={{
                    min: minReturnDate
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <CalendarToday color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ minWidth: 180, flexShrink: 0 }}
                />
              )}
            </Box>
          </>
        ) : (
          <Box sx={{ mt: 3 }}>
            {multiStopParams.map((leg, index) => (
              <MultiStopFlightLeg
                key={`leg-${index}`}
                leg={leg}
                index={index}
                onUpdate={(index, field, value) => {
                  const updated = [...multiStopParams];
                  updated[index][field] = value;
                  setMultiStopParams(updated);
                }}
                onRemove={(index) => {
                  const updated = [...multiStopParams];
                  updated.splice(index, 1);
                  setMultiStopParams(updated);
                }}
                canRemove={multiStopParams.length > 2}
              />
            ))}
            <Button
              variant="outlined"
              startIcon={<Add />}
              onClick={() => {
                setMultiStopParams([...multiStopParams, {
                  origin: { code: '', name: '', city: '' },
                  destination: { code: '', name: '', city: '' },
                  date: ''
                }]);
              }}
              sx={{ mt: 1 }}
              fullWidth={isMobile}
            >
              Add Another Flight Leg
            </Button>
          </Box>
        )}

        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          mt: 1,
          flexWrap: 'wrap',
          flexDirection: isMobile ? 'column' : 'row'
        }}>
          <TextField
            label="Passengers"
            name="adults"
            type="number"
            value={params.adults}
            onChange={handleParamChange}
            margin="normal"
            size="small"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Person color="action" />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: isMobile ? '100%' : 120, flexShrink: 0 }}
          />

          <FormControl margin="normal" size="small" sx={{ minWidth: isMobile ? '100%' : 180, flexShrink: 0 }}>
            <InputLabel>Cabin class</InputLabel>
            <Select
              label="Cabin class"
              name="cabinClass"
              value={params.cabinClass}
              onChange={handleParamChange}
            >
              <MenuItem value="economy">Economy</MenuItem>
              <MenuItem value="premium_economy">Premium Economy</MenuItem>
              <MenuItem value="business">Business</MenuItem>
              <MenuItem value="first">First Class</MenuItem>
            </Select>
          </FormControl>

          <FormControl margin="normal" size="small" sx={{ minWidth: isMobile ? '100%' : 180, flexShrink: 0 }}>
            <InputLabel>Sort by</InputLabel>
            <Select
              label="Sort by"
              name="sortBy"
              value={params.sortBy}
              onChange={handleParamChange}
            >
              <MenuItem value="best">Best</MenuItem>
              <MenuItem value="price">Price</MenuItem>
              <MenuItem value="duration">Duration</MenuItem>
              <MenuItem value="departure">Departure time</MenuItem>
              <MenuItem value="arrival">Arrival time</MenuItem>
            </Select>
          </FormControl>

          <Button
            variant="contained"
            onClick={ApiCall}
            disabled={loading}
            startIcon={<Search />}
            sx={{
              mt: 1.5,
              height: 44,
              minWidth: 120,
              backgroundColor: '#1a73e8',
              '&:hover': {
                backgroundColor: '#0d5bbc'
              },
              flexShrink: 0,
              flexGrow: { xs: 1, sm: 0 },
              fontSize: isMobile ? '0.9375rem' : undefined,
              padding: isMobile ? '8px 16px' : undefined,
              width: isMobile ? '100%' : undefined
            }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Search'}
          </Button>
        </Box>

        {loading && (
          <Box sx={{
            display: 'flex',
            justifyContent: 'center',
            mt: 4,
            minHeight: 300,
            alignItems: 'center'
          }}>
            <CircularProgress size={60} />
          </Box>
        )}

        {!loading && response && tabValue !== 2 && (
          <Box sx={{ mt: 4 }}>
            {response?.data?.itineraries?.length > 0 ? (
              <>
                {tabValue === 0 ? (
                  <Box>
                    <Tabs
                      value={flightTabValue}
                      onChange={handleFlightTabChange}
                      variant={isMobile ? "scrollable" : "fullWidth"}
                      allowScrollButtonsMobile
                      sx={{
                        mb: 3,
                        '& .MuiTabs-indicator': {
                          height: 3
                        },
                        '& .MuiTab-root': {
                          minHeight: 48,
                          padding: isMobile ? '6px 12px' : '12px 16px',
                        }
                      }}
                    >
                      <Tab
                        label={isMobile ? `Outbound` : `Outbound: ${formatDate(params.date)}`}
                        icon={isMobile ? <FlightTakeoff fontSize="small" /> : null}
                        iconPosition="start"
                        sx={{
                          py: isMobile ? 1 : 2,
                          fontSize: isMobile ? '0.75rem' : '0.875rem',
                          minWidth: 'unset'
                        }}
                      />
                      <Tab
                        label={isMobile ? `Return` : `Return: ${formatDate(params.returnDate)}`}
                        disabled={!returnResponse}
                        icon={isMobile ? <FlightLand fontSize="small" /> : null}
                        iconPosition="start"
                        sx={{
                          py: isMobile ? 1 : 2,
                          fontSize: isMobile ? '0.75rem' : '0.875rem',
                          minWidth: 'unset'
                        }}
                      />
                    </Tabs>

                    <Box sx={{
                      display: 'flex',
                      flexDirection: { xs: 'column', md: 'row' },
                      gap: 3
                    }}>
                      <Box sx={{
                        width: '100%',
                        maxWidth: 320,
                        top: 16,
                        alignSelf: 'flex-start',
                        position: isMobile ? null : 'sticky'
                      }}>
                        <Paper sx={{ p: 2, mb: 2 }}>
                          <Typography variant="subtitle1" gutterBottom>Filters</Typography>
                          <Divider sx={{ my: 1 }} />

                          <Typography variant="subtitle2" gutterBottom>Price</Typography>

                          <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>Stops</Typography>
                          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Chip label="Non-stop" variant="outlined" sx={{ mb: 1 }} />
                            <Chip label="1 stop" variant="outlined" sx={{ mb: 1 }} />
                            <Chip label="2+ stops" variant="outlined" />
                          </Box>

                          <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>Airlines</Typography>
                          {(flightTabValue === 0 ? response.data : returnResponse?.data)?.filterStats?.carriers?.map(carrier => (
                            <Box key={carrier.id} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                              <Avatar
                                src={carrier.logoUrl}
                                sx={{ width: 24, height: 24, mr: 1 }}
                                alt={carrier.name}
                              />
                              <Typography variant="body2" noWrap sx={{ flex: 1, minWidth: 0 }}>
                                {carrier.name}
                              </Typography>
                              <Typography variant="body2" sx={{ ml: 1 }}>
                                {carrier.minPrice}
                              </Typography>
                            </Box>
                          ))}
                        </Paper>
                      </Box>

                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        {flightTabValue === 0 ? (
                          <>
                            <Typography variant="h6" gutterBottom>
                              {response.data.itineraries.length} outbound flights found from {params.origin.city} to {params.destination.city}
                            </Typography>

                            {response.data.itineraries.map((itinerary) => (
                              <FlightCard
                                key={`outbound-${itinerary.id}`}
                                itinerary={itinerary}
                                isSelected={selectedOutbound?.id === itinerary.id}
                                onSelect={handleSelectFlight}
                              />
                            ))}
                          </>
                        ) : (
                          <>
                            <Typography variant="h6" gutterBottom>
                              {returnResponse?.data?.itineraries?.length || 0} return flights found from {params.destination.city} to {params.origin.city}
                            </Typography>

                            {returnResponse?.data?.itineraries?.map((itinerary) => (
                              <FlightCard
                                key={`return-${itinerary.id}`}
                                itinerary={itinerary}
                                isReturn={true}
                                isSelected={selectedReturn?.id === itinerary.id}
                                onSelect={handleSelectFlight}
                              />
                            ))}
                          </>
                        )}
                      </Box>
                    </Box>
                  </Box>
                ) : (
                  <Grid container spacing={2} sx={{justifyContent: isMobile ? "center" : null}}>
                    <Grid item xs={12} md={4}>
                      {response.data?.filterStats && (
                        <Paper sx={{ p: 2, mb: 2}}>
                          <Typography variant="subtitle1" gutterBottom>Filters</Typography>
                          <Divider sx={{ my: 1 }} />

                          <Typography variant="subtitle2" gutterBottom>Price</Typography>

                          <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>Stops</Typography>
                          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Chip label="Non-stop" variant="outlined" sx={{ mb: 1 }} />
                            <Chip label="1 stop" variant="outlined" sx={{ mb: 1 }} />
                            <Chip label="2+ stops" variant="outlined" />
                          </Box>

                          <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>Airlines</Typography>
                          {response.data.filterStats.carriers?.map(carrier => (
                            <Box key={carrier.id} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                              <Avatar src={carrier.logoUrl} sx={{ width: 24, height: 24, mr: 1 }} />
                              <Typography variant="body2">{carrier.name}</Typography>
                              <Typography variant="body2" sx={{ ml: 'auto' }}>{carrier.minPrice}</Typography>
                            </Box>
                          ))}
                        </Paper>
                      )}
                    </Grid>

                    <Grid item xs={12} md={isMobile ? 12 : 8}>
                      <Typography variant="h6" gutterBottom>
                        {response.data.itineraries.length} flights found from {params.origin.city} to {params.destination.city}
                      </Typography>

                      {response.data.itineraries.map((itinerary) => (
                        <FlightCard
                          key={`oneway-${itinerary.id}`}
                          itinerary={itinerary}
                          isSelected={selectedOutbound?.id === itinerary.id}
                          onSelect={handleSelectFlight}
                        />
                      ))}
                    </Grid>
                  </Grid>
                )}
              </>
            ) : (
              <Alert severity="warning" sx={{ mt: 2 }}>
                No flights found for your search criteria
              </Alert>
            )}
          </Box>
        )}

        {!loading && response && tabValue === 2 && (
          <Box sx={{ mt: 4 }}>
            {response?.data?.itineraries?.length > 0 ? (
              <>
                <Typography variant="h6" gutterBottom>
                  {response.data.itineraries.length} multi-stop itineraries found
                </Typography>

                {response.data.itineraries.map((itinerary) => (
                  <Card
                    key={`multi-${itinerary.id}`}
                    sx={{
                      mb: 2,
                      border: selectedOutbound?.id === itinerary.id ? '2px solid' : '1px solid',
                      borderColor: selectedOutbound?.id === itinerary.id ? 'primary.main' : 'divider',
                      backgroundColor: selectedOutbound?.id === itinerary.id ? 'primary.light' : 'background.paper',
                    }}
                    onClick={() => handleSelectFlight(itinerary)}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Typography variant="h6" color="primary">
                          {itinerary.price?.formatted}
                        </Typography>
                        <Typography variant="body2">
                          {formatCabinClass(params.cabinClass)}
                        </Typography>
                      </Box>

                      {itinerary.legs?.map((leg, legIndex) => (
                        <FlightLegDetail key={`leg-${legIndex}`} leg={leg} />
                      ))}

                      <Button
                        variant={selectedOutbound?.id === itinerary.id ? "contained" : "outlined"}
                        fullWidth
                        sx={{ mt: 2 }}
                      >
                        {selectedOutbound?.id === itinerary.id ? 'Selected' : 'Select Itinerary'}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : (
              <Alert severity="warning" sx={{ mt: 2 }}>
                No multi-stop itineraries found for your search criteria
              </Alert>
            )}
          </Box>
        )}

        {error && (
          <Box sx={{ mt: 3 }}>
            <Alert severity="error" sx={{ mb: 2 }}>
              Error: {error.message}
            </Alert>
            <pre style={{
              backgroundColor: '#ffebee',
              padding: '16px',
              borderRadius: '4px',
              overflowX: 'auto'
            }}>
              {JSON.stringify(error, null, 2)}
            </pre>
          </Box>
        )}

        {(selectedOutbound || selectedReturn) && (
          <Paper sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            p: 2,
            boxShadow: 3,
            zIndex: 1000,
            backgroundColor: 'background.paper'
          }}>
            <Box sx={{
              maxWidth: 1200,
              margin: 'auto',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 2
            }}>
              <Box>
                <Typography variant="subtitle1" fontWeight="bold">
                  Your Selection
                </Typography>
                <Typography variant="body2">
                  {selectedOutbound && `Outbound: ${formatDate(tabValue === 2 ? multiStopParams[0].date : params.date)}`}
                  {selectedOutbound && selectedReturn && ' • '}
                  {selectedReturn && `Return: ${formatDate(tabValue === 2 ? multiStopParams[1].date : params.returnDate)}`}
                </Typography>
              </Box>
              <Button
                variant="contained"
                size="large"
                sx={{
                  backgroundColor: '#1a73e8',
                  '&:hover': {
                    backgroundColor: '#0d5bbc'
                  }
                }}
              >
                Continue to Booking
              </Button>
            </Box>
          </Paper>
        )}
      </Paper>
    </Box>
  );
};

export default FlightSearch;