import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AerolineaEntity } from './aerolinea.entity/aerolinea.entity';
import { BusinessError, BusinessLogicException } from '../shared/errors/business-errors';

@Injectable()
export class AerolineaService {
       constructor(
       @InjectRepository(AerolineaEntity)
       private readonly aerolineaRepository: Repository<AerolineaEntity>
   ){}

   async findAll(): Promise<AerolineaEntity[]> {
       return this.aerolineaRepository.find({ relations: ['aeropuertos'] });
   }

    async findOne(id: string): Promise<AerolineaEntity> {
        const aerolinea = await this.aerolineaRepository.findOne({where: {id}, relations: ["aeropuertos"] } );
        if (!aerolinea)
            throw new BusinessLogicException(`Aerolinea con id ${id} no existe`, BusinessError.NOT_FOUND);
   
        return aerolinea;
    }

    async create(aerolinea: AerolineaEntity): Promise<AerolineaEntity> {
        const fechaFundacion = new Date(aerolinea.fechaFundacion);

        if (fechaFundacion >= new Date()) {
            throw new BusinessLogicException(`La fecha de fundación no puede ser mayor o igual a la fecha actual`, BusinessError.PRECONDITION_FAILED);
        }

        if (!aerolinea.nombre || aerolinea.nombre.trim() === '') {
            throw new BusinessLogicException(`El nombre de la aerolínea no puede estar vacío`, BusinessError.PRECONDITION_FAILED);
        }

        return this.aerolineaRepository.save(aerolinea);
    }

    async update(id: string, aerolinea: AerolineaEntity): Promise<AerolineaEntity> {

        if (aerolinea.fechaFundacion >= new Date()) {
            throw new BusinessLogicException(`La fecha de fundación no puede ser mayor o igual a la fecha actual`, BusinessError.PRECONDITION_FAILED);
        }

        if (!aerolinea.nombre || aerolinea.nombre.trim() === '') {
            throw new BusinessLogicException(`El nombre de la aerolínea no puede estar vacío`, BusinessError.PRECONDITION_FAILED);
        }

        
        const persistedAerolinea = await this.aerolineaRepository.findOne({where: {id}, relations: ["aeropuertos"] } );

        if (!persistedAerolinea)
            throw new BusinessLogicException(`Aerolinea con id ${id} no existe`, BusinessError.NOT_FOUND);

        await this.aerolineaRepository.update(id, aerolinea);
        return this.findOne(id);
    }

    async remove(id: string) {

        const persistedAerolinea = await this.aerolineaRepository.findOne({where: {id}, relations: ["aeropuertos"] } );
        
        if (!persistedAerolinea)
            throw new BusinessLogicException(`Aerolinea con id ${id} no existe`, BusinessError.NOT_FOUND);
        
        await this.aerolineaRepository.delete(id);
    }
}
