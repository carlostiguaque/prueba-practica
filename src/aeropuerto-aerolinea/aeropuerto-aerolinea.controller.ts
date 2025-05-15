import { Controller, Post, Get, Param, Put, Delete, Body, HttpCode, HttpStatus, UseInterceptors } from '@nestjs/common';
import { AerolineaAeropuertoService } from './aeropuerto-aerolinea.service';
import { AeropuertoEntity } from '../aeropuerto/aeropuerto.entity/aeropuerto.entity';
import { BusinessErrorsInterceptor } from '../shared/interceptors/business-errors.interceptor';

@Controller('airlines')
@UseInterceptors(BusinessErrorsInterceptor)
export class AeropuertoAerolineaController {
  constructor(private readonly aeropuertoAerolineaService: AerolineaAeropuertoService) {}

  @Post(':aerolineaId/airports/:aeropuertoId')
  async addAirportToAirline(@Param('aerolineaId') aerolineaId: string, @Param('aeropuertoId') aeropuertoId: string) {
    return await this.aeropuertoAerolineaService.addAirportToAirline(aerolineaId, aeropuertoId);
  }

  @Get(':aerolineaId/airports')
  async findAirportsFromAirline(@Param('aerolineaId') aerolineaId: string) {
    return await this.aeropuertoAerolineaService.findAirportsFromAirline(aerolineaId);
  }

  @Get(':aerolineaId/airports/:aeropuertoId')
  async findAirportFromAirline(@Param('aerolineaId') aerolineaId: string, @Param('aeropuertoId') aeropuertoId: string) {
    return await this.aeropuertoAerolineaService.findAirportFromAirline(aerolineaId, aeropuertoId);
  }

  @Put(':aerolineaId/airports')
  async updateAirportsFromAirline(@Param('aerolineaId') aerolineaId: string, @Body() aeropuertos: AeropuertoEntity[]) {
    return await this.aeropuertoAerolineaService.updateAirportsFromAirline(aerolineaId, aeropuertos);
  }

  @Delete(':aerolineaId/airports/:aeropuertoId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteAirportFromAirline(@Param('aerolineaId') aerolineaId: string, @Param('aeropuertoId') aeropuertoId: string) {
    return await this.aeropuertoAerolineaService.deleteAirportFromAirline(aerolineaId, aeropuertoId);
  }
}
